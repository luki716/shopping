create table if not exists public.shopping_lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (length(btrim(name)) > 0),
  items jsonb not null default '[]'::jsonb check (jsonb_typeof(items) = 'array'),
  created_at timestamptz not null default now()
);

create index if not exists shopping_lists_user_created_idx
  on public.shopping_lists (user_id, created_at desc);

alter table public.shopping_lists enable row level security;

create policy "Users can view their shopping lists"
  on public.shopping_lists for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can create their shopping lists"
  on public.shopping_lists for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update their shopping lists"
  on public.shopping_lists for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their shopping lists"
  on public.shopping_lists for delete
  to authenticated
  using (auth.uid() = user_id);

grant select, insert, update, delete on public.shopping_lists to authenticated;
