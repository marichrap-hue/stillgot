-- Час заняття: з — до. Необов'язковий: заняття може мати лише дату.
alter table public.lessons
  add column start_time time,
  add column end_time time,
  add constraint lessons_time_order check (start_time is null or end_time is null or end_time > start_time);
