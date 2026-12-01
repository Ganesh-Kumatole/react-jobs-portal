grant insert, update, delete on table public.jobs to authenticated;

create policy "Authenticated users can insert their own jobs"
on public.jobs
for insert
to authenticated
with check (auth.uid()::text = author_id);

create policy "Authors can update their own jobs"
on public.jobs
for update
to authenticated
using (auth.uid()::text = author_id)
with check (auth.uid()::text = author_id);

create policy "Authors can delete their own jobs"
on public.jobs
for delete
to authenticated
using (auth.uid()::text = author_id);
