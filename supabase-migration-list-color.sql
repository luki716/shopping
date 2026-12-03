alter table public.shopping_lists
  add column if not exists color text not null default 'sage';

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'shopping_lists_color_check'
      and conrelid = 'public.shopping_lists'::regclass
  ) then
    alter table public.shopping_lists
      add constraint shopping_lists_color_check
      check (color in ('sage', 'peach', 'ocean', 'lavender', 'rose', 'lemon'));
  end if;
end;
$$;
