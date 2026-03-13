-- =========================================================
-- Together.pk  –  Storage Buckets
-- Run AFTER 001_schema.sql
-- =========================================================

-- ─── Event Covers Bucket ─────────────────────────────────

insert into storage.buckets (id, name, public)
values ('event-covers', 'event-covers', true)
on conflict (id) do nothing;

-- Anyone can view event cover images (public bucket)
create policy "event_covers_public_read"
  on storage.objects for select
  using (bucket_id = 'event-covers');

-- Only admins can upload / update / delete cover images
create policy "event_covers_admin_insert"
  on storage.objects for insert
  with check (
    bucket_id = 'event-covers'
    and exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

create policy "event_covers_admin_update"
  on storage.objects for update
  using (
    bucket_id = 'event-covers'
    and exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

create policy "event_covers_admin_delete"
  on storage.objects for delete
  using (
    bucket_id = 'event-covers'
    and exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- ─── Avatar Bucket (optional, for future use) ─────────────

insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

create policy "avatars_public_read"
  on storage.objects for select
  using (bucket_id = 'avatars');

-- Authenticated users can upload their own avatar
create policy "avatars_user_insert"
  on storage.objects for insert
  with check (
    bucket_id = 'avatars'
    and auth.uid() is not null
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "avatars_user_update"
  on storage.objects for update
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "avatars_user_delete"
  on storage.objects for delete
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
