-- Поділитися календарем для перегляду: у пакета з'являється секретний токен посилання.
-- Немає токена — календар бачить лише власниця. Є — будь-хто з посиланням бачить його без входу,
-- лише читання і лише цей один пакет (без суми й валюти).
alter table public.packs add column share_token uuid unique;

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
    'lessons', coalesce(
      (select json_agg(json_build_object(
          'id', l.id, 'date', l.date, 'status', l.status,
          'start_time', l.start_time, 'end_time', l.end_time))
       from public.lessons l where l.pack_id = p.id),
      '[]'::json)
  )
  from public.packs p
  where token is not null and p.share_token = token
$$;

revoke all on function public.get_shared_pack(uuid) from public;
grant execute on function public.get_shared_pack(uuid) to anon, authenticated;
