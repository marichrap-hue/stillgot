-- Оплачене заняття всюди називається «session» (фіча «Session and friendly errors», spec FR-012, FR-013).
-- Таблицю перейменовуємо, а не копіюємо: дані, id, зв'язки, захист (RLS) і права лишаються на місці.
-- Усе в одній транзакції: або перейменовано все, або нічого.

begin;

alter table public.lessons rename to sessions;

-- Ключі, перевірки й індекси, назви яких Postgres узяв зі старої назви таблиці
-- (lessons_pkey, lessons_user_id_fkey, lessons_pack_id_fkey, lessons_time_order, lessons_pack_id_idx,
-- lessons_user_date_idx): міняємо «lessons» на «sessions» у кожній. Індекс ключа перейменовується
-- разом із ключем, тож індекси — другим кроком.
do $$
declare
  r record;
begin
  for r in
    select conname from pg_constraint
    where conrelid = 'public.sessions'::regclass and conname like 'lessons%'
  loop
    execute format('alter table public.sessions rename constraint %I to %I',
      r.conname, replace(r.conname, 'lessons', 'sessions'));
  end loop;

  for r in
    select indexname from pg_indexes
    where schemaname = 'public' and tablename = 'sessions' and indexname like 'lessons%'
  loop
    execute format('alter index public.%I rename to %I',
      r.indexname, replace(r.indexname, 'lessons', 'sessions'));
  end loop;
end
$$;

alter policy "lessons: own rows" on public.sessions rename to "sessions: own rows";

-- Календар за посиланням: читає sessions і віддає список під ключем «sessions».
-- Хто може викликати і що видно — без змін: один календар, лише перегляд, без суми й валюти.
create or replace function public.get_shared_pack(token uuid)
returns json
language sql
stable
security definer
set search_path = ''
as $$
  select json_build_object(
    'id', p.id,
    'name', p.name,
    'total', p.total,
    'paid_on', p.paid_on,
    'sessions', coalesce(
      (select json_agg(json_build_object(
          'id', s.id, 'date', s.date, 'status', s.status,
          'start_time', s.start_time, 'end_time', s.end_time))
       from public.sessions s where s.pack_id = p.id),
      '[]'::json)
  )
  from public.packs p
  where token is not null and p.share_token = token
$$;

revoke all on function public.get_shared_pack(uuid) from public;
grant execute on function public.get_shared_pack(uuid) to anon, authenticated;

commit;
