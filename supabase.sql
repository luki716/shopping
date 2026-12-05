create table if not exists public.shopping_lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (length(btrim(name)) > 0),
  items jsonb not null default '[]'::jsonb check (jsonb_typeof(items) = 'array'),
  color text not null default '#dcefd6'
    check (color ~ '^#[0-9A-Fa-f]{6}$'),
  gradient_start_color text
    check (gradient_start_color is null or gradient_start_color ~ '^#[0-9A-Fa-f]{6}$'),
  created_at timestamptz not null default now()
);

create index if not exists shopping_lists_user_created_idx
  on public.shopping_lists (user_id, created_at desc);

create table if not exists public.shopping_list_shares (
  id uuid primary key default gen_random_uuid(),
  shopping_list_id uuid not null references public.shopping_lists(id) on delete cascade,
  email text not null check (length(btrim(email)) > 0 and email = lower(btrim(email))),
  list_name text not null check (length(btrim(list_name)) > 0),
  invited_by uuid not null default auth.uid() references auth.users(id) on delete cascade,
  accepted_by uuid references auth.users(id) on delete cascade,
  accepted_at timestamptz,
  created_at timestamptz not null default now(),
  unique (shopping_list_id, email),
  check ((accepted_by is null) = (accepted_at is null))
);

create index if not exists shopping_list_shares_pending_email_idx
  on public.shopping_list_shares (email)
  where accepted_by is null;

create table if not exists public.shopping_list_contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (length(btrim(name)) > 0),
  email text not null check (length(btrim(email)) > 0 and email = lower(btrim(email))),
  position integer not null default 0 check (position >= 0),
  created_at timestamptz not null default now(),
  unique (user_id, email)
);

alter table public.shopping_lists enable row level security;
alter table public.shopping_list_shares enable row level security;
alter table public.shopping_list_contacts enable row level security;

create or replace function public.is_shopping_list_owner(p_list_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.shopping_lists as shopping_list
    where shopping_list.id = p_list_id
      and shopping_list.user_id = auth.uid()
  );
$$;

create or replace function public.has_shopping_list_access(p_list_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.is_shopping_list_owner(p_list_id)
    or exists (
      select 1
      from public.shopping_list_shares as share
      where share.shopping_list_id = p_list_id
        and share.accepted_by = auth.uid()
    );
$$;

create or replace function public.accept_shopping_list_invitation(p_invitation_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  updated_rows integer;
begin
  if auth.uid() is null or coalesce(auth.jwt() ->> 'email', '') = '' then
    raise exception 'Zaloguj się kontem Google, aby zaakceptować zaproszenie.';
  end if;

  update public.shopping_list_shares as share
  set accepted_by = auth.uid(),
      accepted_at = pg_catalog.now()
  where share.id = p_invitation_id
    and share.accepted_by is null
    and share.email = pg_catalog.lower(auth.jwt() ->> 'email');

  get diagnostics updated_rows = row_count;
  if updated_rows = 0 then
    raise exception 'Zaproszenie nie istnieje, zostało cofnięte albo należy do innego adresu e-mail.';
  end if;
end;
$$;

create or replace function public.create_shopping_list(
  p_name text,
  p_items jsonb,
  p_color text,
  p_gradient_start_color text default null
)
returns setof public.shopping_lists
language plpgsql
security definer
set search_path = ''
as $$
declare
  owner_id uuid := auth.uid();
begin
  if owner_id is null then
    raise exception 'Zaloguj się ponownie, aby utworzyć listę.'
      using errcode = '42501';
  end if;

  return query
    insert into public.shopping_lists (user_id, name, items, color, gradient_start_color)
    values (owner_id, p_name, p_items, p_color, p_gradient_start_color)
    returning *;
end;
$$;

revoke all on function public.is_shopping_list_owner(uuid) from public, anon;
revoke all on function public.has_shopping_list_access(uuid) from public, anon;
revoke all on function public.accept_shopping_list_invitation(uuid) from public, anon;
revoke all on function public.create_shopping_list(text, jsonb, text, text) from public, anon, authenticated;
grant execute on function public.is_shopping_list_owner(uuid) to authenticated;
grant execute on function public.has_shopping_list_access(uuid) to authenticated;
grant execute on function public.accept_shopping_list_invitation(uuid) to authenticated;
grant execute on function public.create_shopping_list(text, jsonb, text, text) to authenticated;

drop policy if exists "Users can view their shopping lists" on public.shopping_lists;
create policy "Users can view their shopping lists"
  on public.shopping_lists for select
  to authenticated
  using (public.has_shopping_list_access(id));

drop policy if exists "Users can create their shopping lists" on public.shopping_lists;
create policy "Users can create their shopping lists"
  on public.shopping_lists for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their shopping lists" on public.shopping_lists;
create policy "Users can update their shopping lists"
  on public.shopping_lists for update
  to authenticated
  using (public.has_shopping_list_access(id))
  with check (public.has_shopping_list_access(id));

drop policy if exists "Users can delete their shopping lists" on public.shopping_lists;
create policy "Users can delete their shopping lists"
  on public.shopping_lists for delete
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Owners and invitees can view list shares" on public.shopping_list_shares;
create policy "Owners and invitees can view list shares"
  on public.shopping_list_shares for select
  to authenticated
  using (
    public.is_shopping_list_owner(shopping_list_id)
    or email = pg_catalog.lower(coalesce(auth.jwt() ->> 'email', ''))
    or accepted_by = auth.uid()
  );

drop policy if exists "List owners can invite collaborators" on public.shopping_list_shares;
create policy "List owners can invite collaborators"
  on public.shopping_list_shares for insert
  to authenticated
  with check (
    public.is_shopping_list_owner(shopping_list_id)
    and invited_by = auth.uid()
    and accepted_by is null
    and accepted_at is null
    and email <> pg_catalog.lower(coalesce(auth.jwt() ->> 'email', ''))
  );

drop policy if exists "Owners can revoke shares and invitees can decline" on public.shopping_list_shares;
create policy "Owners can revoke shares and invitees can decline"
  on public.shopping_list_shares for delete
  to authenticated
  using (
    public.is_shopping_list_owner(shopping_list_id)
    or (
      email = pg_catalog.lower(coalesce(auth.jwt() ->> 'email', ''))
      and accepted_by is null
    )
  );

revoke update on public.shopping_lists from public, anon, authenticated;
grant select, insert, delete on public.shopping_lists to authenticated;
grant update (name, items, color, gradient_start_color) on public.shopping_lists to authenticated;
revoke all on public.shopping_list_shares from public, anon, authenticated;
grant select, insert, delete on public.shopping_list_shares to authenticated;

revoke all on public.shopping_list_contacts from public, anon, authenticated;
grant select, insert, update, delete on public.shopping_list_contacts to authenticated;

drop policy if exists "Users can view their saved contacts" on public.shopping_list_contacts;
create policy "Users can view their saved contacts"
  on public.shopping_list_contacts for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can add their saved contacts" on public.shopping_list_contacts;
create policy "Users can add their saved contacts"
  on public.shopping_list_contacts for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their saved contacts" on public.shopping_list_contacts;
create policy "Users can update their saved contacts"
  on public.shopping_list_contacts for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their saved contacts" on public.shopping_list_contacts;
create policy "Users can delete their saved contacts"
  on public.shopping_list_contacts for delete
  to authenticated
  using (auth.uid() = user_id);
