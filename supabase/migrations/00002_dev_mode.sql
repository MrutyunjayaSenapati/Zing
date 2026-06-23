-- Development mode: disable RLS on all tables
-- Re-enable before production
alter table profiles disable row level security;
alter table posts disable row level security;
alter table post_media disable row level security;
alter table comments disable row level security;
alter table likes disable row level security;
alter table saved_posts disable row level security;
alter table follows disable row level security;
alter table notifications disable row level security;
alter table conversations disable row level security;
alter table conversation_participants disable row level security;
alter table messages disable row level security;
alter table stories disable row level security;
alter table story_views disable row level security;
alter table hashtags disable row level security;
alter table post_hashtags disable row level security;
alter table reports disable row level security;

-- Make storage buckets public (no auth required for dev)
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

create policy "Dev: any upload avatars"
  on storage.objects for insert
  with check (bucket_id = 'avatars');

create policy "Dev: any upload post media"
  on storage.objects for insert
  with check (bucket_id = 'post-media');

create policy "Dev: any upload story media"
  on storage.objects for insert
  with check (bucket_id = 'story-media');
