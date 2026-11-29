-- Дата оплати пакета необов'язкова: наступний пакет платять, коли закінчились оплачені заняття.
alter table public.packs alter column paid_on drop not null;
