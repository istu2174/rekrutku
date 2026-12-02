-- Rekrutku initial schema. Run once in the Supabase SQL editor (or `supabase db push`).

create extension if not exists pgcrypto;

-- ---------- tables ----------

create table public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  owner_id uuid not null unique references auth.users (id) on delete cascade,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  title text not null check (char_length(title) between 2 and 100),
  slug text not null unique,
  location text not null default '',
  employment_type text not null default 'Penuh waktu'
    check (employment_type in ('Penuh waktu', 'Paruh waktu', 'Kontrak', 'Magang')),
  description text not null default '',
  requirements text[] not null default '{}',
  status text not null default 'open' check (status in ('open', 'closed')),
  created_at timestamptz not null default now()
);
create index jobs_company_idx on public.jobs (company_id);

create table public.candidates (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs (id) on delete cascade,
  company_id uuid not null references public.companies (id) on delete cascade,
  seq int not null default 0,
  name text not null,
  email text not null,
  phone text,
  cv_path text not null,
  stage text not null default 'baru'
    check (stage in ('baru', 'disaring', 'interview', 'diterima', 'ditolak')),
  ai_status text not null default 'analyzing' check (ai_status in ('analyzing', 'done', 'failed')),
  ai_error text,
  score int check (score between 0 and 100),
  summary text,
  strengths jsonb not null default '[]',
  gaps jsonb not null default '[]',
  skills text[] not null default '{}',
  years_experience numeric,
  notes text not null default '',
  result_token text unique,
  is_seed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index candidates_job_email_idx on public.candidates (job_id, lower(email));
create index candidates_company_idx on public.candidates (company_id);
create index candidates_job_idx on public.candidates (job_id);

-- Daily AI analysis counter per company (global total = sum over a day).
create table public.ai_usage (
  day date not null,
  company_id uuid not null references public.companies (id) on delete cascade,
  count int not null default 0,
  primary key (day, company_id)
);

create table public.rate_limits (
  day date not null,
  ip_hash text not null,
  count int not null default 0,
  primary key (day, ip_hash)
);

-- Realtime goes through this table so no personal data reaches the browser.
create table public.candidate_events (
  id bigserial primary key,
  company_id uuid not null references public.companies (id) on delete cascade,
  candidate_id uuid not null,
  kind text not null,
  created_at timestamptz not null default now()
);
create index candidate_events_company_idx on public.candidate_events (company_id);

-- ---------- triggers ----------

create function public.candidates_before_insert() returns trigger
language plpgsql as $$
begin
  -- company_id always follows the job; seq numbers "Pelamar #N" per job.
  select company_id into new.company_id from public.jobs where id = new.job_id;
  select coalesce(max(seq), 0) + 1 into new.seq from public.candidates where job_id = new.job_id;
  return new;
end $$;

create trigger candidates_before_insert before insert on public.candidates
for each row execute function public.candidates_before_insert();

create function public.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

create trigger candidates_touch before update on public.candidates
for each row execute function public.touch_updated_at();

-- ---------- helpers ----------

create function public.my_company_id() returns uuid
language sql stable security definer set search_path = public as $$
  select id from public.companies where owner_id = auth.uid()
$$;

create function public.is_demo_company(p_company uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select is_demo from public.companies where id = p_company), false)
$$;

-- Atomic quota check: returns 'ok' | 'ip' | 'company' | 'global'; counts only on 'ok'.
-- p_ip_hash null = no per-IP limit (HR re-analysis).
create function public.consume_quota(
  p_ip_hash text, p_company_id uuid, p_company_cap int, p_global_cap int, p_day date
) returns text
language plpgsql security definer set search_path = public as $$
declare
  v_global int;
  v_company int;
  v_ip int;
begin
  perform pg_advisory_xact_lock(hashtext('consume_quota:' || p_day::text));

  select coalesce(sum(count), 0) into v_global from public.ai_usage where day = p_day;
  if v_global >= p_global_cap then return 'global'; end if;

  select coalesce(max(count), 0) into v_company from public.ai_usage
    where day = p_day and company_id = p_company_id;
  if v_company >= p_company_cap then return 'company'; end if;

  if p_ip_hash is not null then
    select coalesce(max(count), 0) into v_ip from public.rate_limits
      where day = p_day and ip_hash = p_ip_hash;
    if v_ip >= 3 then return 'ip'; end if;
    insert into public.rate_limits (day, ip_hash, count) values (p_day, p_ip_hash, 1)
      on conflict (day, ip_hash) do update set count = public.rate_limits.count + 1;
  end if;

  insert into public.ai_usage (day, company_id, count) values (p_day, p_company_id, 1)
    on conflict (day, company_id) do update set count = public.ai_usage.count + 1;
  return 'ok';
end $$;

revoke execute on function public.consume_quota(text, uuid, int, int, date) from public, anon, authenticated;

-- ---------- row level security ----------

alter table public.companies enable row level security;
alter table public.jobs enable row level security;
alter table public.candidates enable row level security;
alter table public.ai_usage enable row level security;
alter table public.rate_limits enable row level security;
alter table public.candidate_events enable row level security;

create policy companies_select on public.companies for select using (owner_id = auth.uid());
create policy companies_insert on public.companies for insert with check (owner_id = auth.uid() and not is_demo);
create policy companies_update on public.companies for update
  using (owner_id = auth.uid() and not is_demo) with check (owner_id = auth.uid() and not is_demo);

create policy jobs_select on public.jobs for select using (company_id = public.my_company_id());
create policy jobs_insert on public.jobs for insert with check (company_id = public.my_company_id());
create policy jobs_update on public.jobs for update
  using (company_id = public.my_company_id()) with check (company_id = public.my_company_id());
create policy jobs_delete on public.jobs for delete
  using (company_id = public.my_company_id() and not public.is_demo_company(company_id));

-- Visitor applications in the demo company are only reachable through the server, masked.
create policy candidates_select on public.candidates for select
  using (company_id = public.my_company_id() and (is_seed or not public.is_demo_company(company_id)));
create policy candidates_update on public.candidates for update
  using (company_id = public.my_company_id() and (is_seed or not public.is_demo_company(company_id)))
  with check (company_id = public.my_company_id());
create policy candidates_delete on public.candidates for delete
  using (company_id = public.my_company_id() and not is_seed and not public.is_demo_company(company_id));

create policy candidate_events_select on public.candidate_events for select
  using (company_id = public.my_company_id());

-- ai_usage and rate_limits: no policies, service role only.

-- ---------- storage & realtime ----------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('cv', 'cv', false, 5242880, array['application/pdf'])
on conflict (id) do nothing;

alter publication supabase_realtime add table public.candidate_events;
