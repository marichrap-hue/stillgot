-- Stillgot: пакети занять і самі заняття.
-- Кожен запис належить користувачу (user_id); захист (RLS) дає бачити й міняти лише своє.

-- Пакет: скільки занять оплачено, коли і скільки це коштувало (у своїй валюті).
create table public.packs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  total integer not null check (total > 0),
  paid_on date not null,
  amount numeric(12, 2) check (amount >= 0),
  currency char(3) check (currency ~ '^[A-Z]{3}$'),
  created_at timestamptz not null default now()
);

-- Заняття: дата і стан — пройдене (done) чи заплановане (planned).
create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  pack_id uuid not null references public.packs (id) on delete cascade,
  date date not null,
  status text not null default 'planned' check (status in ('done', 'planned')),
  created_at timestamptz not null default now()
);

create index packs_user_id_idx on public.packs (user_id);
create index lessons_pack_id_idx on public.lessons (pack_id);
create index lessons_user_date_idx on public.lessons (user_id, date);

alter table public.packs enable row level security;
alter table public.lessons enable row level security;

-- Пакети: лише свої.
create policy "packs: own rows" on public.packs
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Заняття: лише свої і лише у своєму пакеті.
create policy "lessons: own rows" on public.lessons
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.packs p
      where p.id = pack_id and p.user_id = (select auth.uid())
    )
  );

-- Гості (без входу) не мають доступу; ввійшлі — лише через політики вище.
revoke all on public.packs, public.lessons from anon;
grant select, insert, update, delete on public.packs, public.lessons to authenticated;
