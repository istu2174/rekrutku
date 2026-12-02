-- A job may be open to women only or men only. The applicant states their gender on the form;
-- the server checks it against this column and does not store it. The AI never scores gender.
alter table public.jobs
  add column gender_req text not null default 'semua'
  check (gender_req in ('semua', 'perempuan', 'laki-laki'));

grant update (gender_req) on public.jobs to authenticated;
