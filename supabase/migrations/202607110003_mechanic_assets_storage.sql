-- Publicly readable workshop logos/photos. Only an authenticated admin may mutate files.
insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
) values (
  'mechanic-assets',
  'mechanic-assets',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']::text[]
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy mechanic_assets_public_read
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'mechanic-assets');

create policy mechanic_assets_admin_insert
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'mechanic-assets' and public.is_admin());

create policy mechanic_assets_admin_update
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'mechanic-assets' and public.is_admin())
  with check (bucket_id = 'mechanic-assets' and public.is_admin());

create policy mechanic_assets_admin_delete
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'mechanic-assets' and public.is_admin());
