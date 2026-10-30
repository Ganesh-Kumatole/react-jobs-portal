create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  title varchar(120) not null check (char_length(btrim(title)) > 0),
  type text not null check (type in ('Full-Time', 'Part-Time', 'Remote', 'Internship')),
  description text not null check (char_length(btrim(description)) between 1 and 2000),
  location varchar(100) not null check (char_length(btrim(location)) > 0),
  salary_min integer not null,
  salary_max integer not null,
  company_name varchar(100) not null check (char_length(btrim(company_name)) > 0),
  company_description varchar(1000),
  contact_email text not null check (contact_email ~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$'),
  contact_phone text,
  website_url text,
  author_id text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint jobs_salary_bounds_check check (salary_max >= salary_min)
);

create function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger jobs_set_updated_at
before update on public.jobs
for each row
execute function public.set_updated_at();

alter table public.jobs enable row level security;

create policy "Public can read jobs"
on public.jobs
for select
to anon, authenticated
using (true);
