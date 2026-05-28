-- Supabase Storage: app buckets + RLS policies.
-- Idempotent — safe to re-run. See docs/plans/STORAGE_SETUP.md.

insert into storage.buckets (id, name, public)
values
  ('id-photos','id-photos', true),
  ('avatars','avatars', true),
  ('company-logos','company-logos', true),
  ('equipment-docs','equipment-docs', true),
  ('job-photos','job-photos', true)
on conflict (id) do update set public = excluded.public;

-- Public read for the five app buckets
drop policy if exists "rg public read" on storage.objects;
create policy "rg public read" on storage.objects for select to public
  using (bucket_id in ('id-photos','avatars','company-logos','equipment-docs','job-photos'));

-- Authenticated users may upload
drop policy if exists "rg auth insert" on storage.objects;
create policy "rg auth insert" on storage.objects for insert to authenticated
  with check (bucket_id in ('id-photos','avatars','company-logos','equipment-docs','job-photos'));

-- Authenticated users may overwrite (upsert is used)
drop policy if exists "rg auth update" on storage.objects;
create policy "rg auth update" on storage.objects for update to authenticated
  using (bucket_id in ('id-photos','avatars','company-logos','equipment-docs','job-photos'));

-- Authenticated users may delete
drop policy if exists "rg auth delete" on storage.objects;
create policy "rg auth delete" on storage.objects for delete to authenticated
  using (bucket_id in ('id-photos','avatars','company-logos','equipment-docs','job-photos'));
