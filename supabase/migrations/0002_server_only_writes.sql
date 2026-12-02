-- Candidate writes go only through server routes and actions, which use the service role
-- after an ownership check. Browser clients could otherwise rewrite any column of their own
-- rows, e.g. point a seed row's cv_path at another demo visitor's CV.
drop policy if exists candidates_update on public.candidates;
drop policy if exists candidates_delete on public.candidates;
revoke insert, update, delete on public.candidates from anon, authenticated;

-- Job owners edit content and status only: no slug, company_id or created_at changes.
revoke update on public.jobs from anon, authenticated;
grant update (title, location, employment_type, description, requirements, status) on public.jobs to authenticated;
