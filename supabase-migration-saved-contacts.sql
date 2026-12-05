create table if not exists public.shopping_list_contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (length(btrim(name)) > 0),
  email text not null check (length(btrim(email)) > 0 and email = lower(btrim(email))),
  position integer not null default 0,
  created_at timestamptz not null default now(),
  unique (user_id, email)
);

alter table public.shopping_list_contacts
  add column if not exists position integer not null default 0;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'shopping_list_contacts_position_check'
      and conrelid = 'public.shopping_list_contacts'::regclass
  ) then
    alter table public.shopping_list_contacts
      add constraint shopping_list_contacts_position_check check (position >= 0);
  end if;
end
$$;

alter table public.shopping_list_contacts enable row level security;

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
