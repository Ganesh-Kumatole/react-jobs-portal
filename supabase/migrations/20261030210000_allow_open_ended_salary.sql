alter table public.jobs
  alter column salary_max drop not null;

alter table public.jobs
  drop constraint jobs_salary_bounds_check,
  add constraint jobs_salary_bounds_check
    check (salary_max is null or salary_max >= salary_min);
