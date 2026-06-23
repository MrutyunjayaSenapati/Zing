-- Dev mode: allow anonymous storage uploads (no JWT bridge configured yet)
drop policy if exists "Avatar images are publicly accessible" on storage.objects;
drop policy if exists "Users can upload their own avatar" on storage.objects;
drop policy if exists "Users can update their own avatar" on storage.objects;
drop policy if exists "Users can delete their own avatar" on storage.objects;
drop policy if exists "Post media is publicly accessible" on storage.objects;
drop policy if exists "Users can upload post media" on storage.objects;
drop policy if exists "Users can delete their own post media" on storage.objects;
drop policy if exists "Story media is publicly accessible" on storage.objects;
drop policy if exists "Users can upload story media" on storage.objects;
drop policy if exists "Users can delete their own story media" on storage.objects;
drop policy if exists "Public upload avatars" on storage.objects;
drop policy if exists "Public upload post media" on storage.objects;
drop policy if exists "Public upload story media" on storage.objects;
drop policy if exists "Dev: any upload avatars" on storage.objects;
drop policy if exists "Dev: any upload post media" on storage.objects;
drop policy if exists "Dev: any upload story media" on storage.objects;

create policy "Dev: any upload avatars"
  on storage.objects for insert
  with check (bucket_id = 'avatars');

create policy "Dev: any upload post media"
  on storage.objects for insert
  with check (bucket_id = 'post-media');

create policy "Dev: any upload story media"
  on storage.objects for insert
  with check (bucket_id = 'story-media');
