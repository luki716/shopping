alter table public.shopping_lists
  add column if not exists color text not null default '#dcefd6';

alter table public.shopping_lists
  alter column color set default '#dcefd6';

alter table public.shopping_lists
  add column if not exists gradient_start_color text;

alter table public.shopping_lists
  drop constraint if exists shopping_lists_color_check;

alter table public.shopping_lists
  drop constraint if exists shopping_lists_gradient_start_color_check;

update public.shopping_lists
set color = case color
  when 'sage' then '#dcefd6'
  when 'peach' then '#f8dfd0'
  when 'ocean' then '#d5eaf3'
  when 'lavender' then '#e5dcf5'
  when 'rose' then '#f4dce2'
  when 'lemon' then '#f3e9bd'
  else color
end;

alter table public.shopping_lists
  add constraint shopping_lists_color_check
  check (color ~ '^#[0-9A-Fa-f]{6}$');

alter table public.shopping_lists
  add constraint shopping_lists_gradient_start_color_check
  check (gradient_start_color is null or gradient_start_color ~ '^#[0-9A-Fa-f]{6}$');

drop function if exists public.create_shopping_list(text, jsonb, text);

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

revoke all on function public.create_shopping_list(text, jsonb, text, text)
  from public, anon, authenticated;
grant execute on function public.create_shopping_list(text, jsonb, text, text)
  to authenticated;

grant update (name, items, color, gradient_start_color)
  on public.shopping_lists to authenticated;
