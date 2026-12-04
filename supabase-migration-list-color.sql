alter table public.shopping_lists
  add column if not exists color text not null default '#dcefd6';

alter table public.shopping_lists
  alter column color set default '#dcefd6';

alter table public.shopping_lists
  drop constraint if exists shopping_lists_color_check;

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
