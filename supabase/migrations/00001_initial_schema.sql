-- Zing Initial Schema
-- Creates all 16 tables with RLS policies and storage buckets

-- 0. Extensions
create extension if not exists "pgcrypto";

-- ============================================================
-- TABLES
-- ============================================================

-- 1. Profiles
create table if not exists profiles (
  id uuid primary key default gen_random_uuid(),
  clerk_id text unique not null,
  username text unique not null,
  full_name text,
  bio text,
  avatar_url text,
  followers_count int not null default 0,
  following_count int not null default 0,
  posts_count int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_profiles_clerk_id on profiles(clerk_id);
create index if not exists idx_profiles_username on profiles(username);

-- 2. Posts
create table if not exists posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  caption text,
  location text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_posts_user_id on posts(user_id);
create index if not exists idx_posts_created_at on posts(created_at desc);

-- 3. Post Media
create table if not exists post_media (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references posts(id) on delete cascade,
  url text not null,
  type text not null check (type in ('image', 'video')),
  width int,
  height int,
  duration float,
  sort_order int not null default 0
);

create index if not exists idx_post_media_post_id on post_media(post_id);

-- 4. Comments
create table if not exists comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references posts(id) on delete cascade,
  user_id uuid not null references profiles(id),
  content text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_comments_post_id on comments(post_id);
create index if not exists idx_comments_user_id on comments(user_id);

-- 5. Likes
create table if not exists likes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id),
  post_id uuid not null references posts(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(user_id, post_id)
);

create index if not exists idx_likes_post_id on likes(post_id);
create index if not exists idx_likes_user_id on likes(user_id);

-- 6. Saved Posts
create table if not exists saved_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id),
  post_id uuid not null references posts(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(user_id, post_id)
);

create index if not exists idx_saved_posts_user_id on saved_posts(user_id);

-- 7. Follows
create table if not exists follows (
  id uuid primary key default gen_random_uuid(),
  follower_id uuid not null references profiles(id),
  following_id uuid not null references profiles(id),
  created_at timestamptz not null default now(),
  unique(follower_id, following_id),
  check(follower_id != following_id)
);

create index if not exists idx_follows_follower_id on follows(follower_id);
create index if not exists idx_follows_following_id on follows(following_id);

-- 8. Notifications
create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id),
  type text not null check (type in ('like', 'comment', 'follow')),
  sender_id uuid not null references profiles(id),
  post_id uuid references posts(id) on delete set null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_user_id on notifications(user_id);
create index if not exists idx_notifications_created_at on notifications(created_at desc);

-- 9. Conversations
create table if not exists conversations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 10. Conversation Participants
create table if not exists conversation_participants (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references conversations(id) on delete cascade,
  profile_id uuid not null references profiles(id),
  last_read_at timestamptz not null default now(),
  unique(conversation_id, profile_id)
);

create index if not exists idx_cp_conversation_id on conversation_participants(conversation_id);
create index if not exists idx_cp_profile_id on conversation_participants(profile_id);

-- 11. Messages
create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references conversations(id) on delete cascade,
  sender_id uuid not null references profiles(id),
  content text not null,
  created_at timestamptz not null default now(),
  read_at timestamptz
);

create index if not exists idx_messages_conversation_id on messages(conversation_id);
create index if not exists idx_messages_created_at on messages(created_at);

-- 12. Stories
create table if not exists stories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  media_url text not null,
  type text not null default 'image' check (type in ('image', 'video')),
  expires_at timestamptz not null default (now() + interval '24 hours'),
  created_at timestamptz not null default now(),
  viewers_count int not null default 0
);

create index if not exists idx_stories_user_id on stories(user_id);
create index if not exists idx_stories_expires_at on stories(expires_at);

-- 13. Story Views
create table if not exists story_views (
  id uuid primary key default gen_random_uuid(),
  story_id uuid not null references stories(id) on delete cascade,
  viewer_id uuid not null references profiles(id),
  created_at timestamptz not null default now(),
  unique(story_id, viewer_id)
);

create index if not exists idx_story_views_story_id on story_views(story_id);

-- 14. Hashtags
create table if not exists hashtags (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  posts_count int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_hashtags_name on hashtags(name);

-- 15. Post Hashtags
create table if not exists post_hashtags (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references posts(id) on delete cascade,
  hashtag_id uuid not null references hashtags(id) on delete cascade,
  unique(post_id, hashtag_id)
);

create index if not exists idx_post_hashtags_post_id on post_hashtags(post_id);
create index if not exists idx_post_hashtags_hashtag_id on post_hashtags(hashtag_id);

-- 16. Reports
create table if not exists reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references profiles(id),
  reported_user_id uuid references profiles(id),
  reported_post_id uuid references posts(id) on delete set null,
  reason text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_reports_reporter_id on reports(reporter_id);

-- ============================================================
-- HELPER FUNCTIONS (must be after tables for FK validation)
-- ============================================================

-- Helper: get Clerk user ID from JWT (sub claim)
create or replace function public.clerk_user_id()
returns text
language sql
stable
as $$
  select nullif(
    current_setting('request.jwt.claims', true)::json ->> 'sub',
    ''
  );
$$;

-- Helper: get local profile UUID from Clerk JWT
create or replace function public.profile_id()
returns uuid
language sql
stable
as $$
  select id from profiles where clerk_id = public.clerk_user_id();
$$;

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

-- Profiles
alter table profiles enable row level security;

create policy "Profiles are viewable by everyone"
  on profiles for select
  using (true);

create policy "Users can insert their own profile"
  on profiles for insert
  with check (clerk_id = public.clerk_user_id());

create policy "Users can update their own profile"
  on profiles for update
  using (clerk_id = public.clerk_user_id());

-- Posts
alter table posts enable row level security;

create policy "Posts are viewable by everyone"
  on posts for select
  using (true);

create policy "Users can create posts"
  on posts for insert
  with check (user_id = public.profile_id());

create policy "Users can update their own posts"
  on posts for update
  using (user_id = public.profile_id());

create policy "Users can delete their own posts"
  on posts for delete
  using (user_id = public.profile_id());

-- Post Media
alter table post_media enable row level security;

create policy "Post media is viewable by everyone"
  on post_media for select
  using (true);

create policy "Users can insert media on their posts"
  on post_media for insert
  with check (
    exists (
      select 1 from posts where posts.id = post_id and posts.user_id = public.profile_id()
    )
  );

create policy "Users can delete media on their posts"
  on post_media for delete
  using (
    exists (
      select 1 from posts where posts.id = post_id and posts.user_id = public.profile_id()
    )
  );

-- Comments
alter table comments enable row level security;

create policy "Comments are viewable by everyone"
  on comments for select
  using (true);

create policy "Users can create comments"
  on comments for insert
  with check (user_id = public.profile_id());

create policy "Users can delete their own comments"
  on comments for delete
  using (user_id = public.profile_id());

-- Likes
alter table likes enable row level security;

create policy "Likes are viewable by everyone"
  on likes for select
  using (true);

create policy "Users can like posts"
  on likes for insert
  with check (user_id = public.profile_id());

create policy "Users can unlike posts"
  on likes for delete
  using (user_id = public.profile_id());

-- Saved Posts
alter table saved_posts enable row level security;

create policy "Users can view their saved posts"
  on saved_posts for select
  using (user_id = public.profile_id());

create policy "Users can save posts"
  on saved_posts for insert
  with check (user_id = public.profile_id());

create policy "Users can unsave posts"
  on saved_posts for delete
  using (user_id = public.profile_id());

-- Follows
alter table follows enable row level security;

create policy "Follows are viewable by everyone"
  on follows for select
  using (true);

create policy "Users can follow others"
  on follows for insert
  with check (follower_id = public.profile_id());

create policy "Users can unfollow"
  on follows for delete
  using (follower_id = public.profile_id());

-- Notifications
alter table notifications enable row level security;

create policy "Users can view their own notifications"
  on notifications for select
  using (user_id = public.profile_id());

create policy "System can create notifications"
  on notifications for insert
  with check (true);

create policy "Users can mark notifications as read"
  on notifications for update
  using (user_id = public.profile_id());

-- Conversations
alter table conversations enable row level security;

create policy "Users can view their conversations"
  on conversations for select
  using (
    exists (
      select 1 from conversation_participants
      where conversation_id = id and profile_id = public.profile_id()
    )
  );

create policy "Users can create conversations"
  on conversations for insert
  with check (true);

-- Conversation Participants
alter table conversation_participants enable row level security;

create policy "Users can view participants in their conversations"
  on conversation_participants for select
  using (
    exists (
      select 1 from conversation_participants cp
      where cp.conversation_id = conversation_id and cp.profile_id = public.profile_id()
    )
  );

create policy "Users can be added to conversations"
  on conversation_participants for insert
  with check (true);

-- Messages
alter table messages enable row level security;

create policy "Users can view messages in their conversations"
  on messages for select
  using (
    exists (
      select 1 from conversation_participants
      where conversation_id = messages.conversation_id and profile_id = public.profile_id()
    )
  );

create policy "Users can send messages"
  on messages for insert
  with check (
    sender_id = public.profile_id() and
    exists (
      select 1 from conversation_participants
      where conversation_id = messages.conversation_id and profile_id = public.profile_id()
    )
  );

create policy "Users can mark messages as read"
  on messages for update
  using (
    exists (
      select 1 from conversation_participants
      where conversation_id = messages.conversation_id and profile_id = public.profile_id()
    )
  );

-- Stories
alter table stories enable row level security;

create policy "Stories are viewable by followers"
  on stories for select
  using (
    exists (
      select 1 from follows
      where following_id = stories.user_id and follower_id = public.profile_id()
    )
    or user_id = public.profile_id()
  );

create policy "Users can create stories"
  on stories for insert
  with check (user_id = public.profile_id());

create policy "Users can delete their own stories"
  on stories for delete
  using (user_id = public.profile_id());

-- Story Views
alter table story_views enable row level security;

create policy "Story views are viewable by story owner"
  on story_views for select
  using (
    exists (
      select 1 from stories where stories.id = story_id and stories.user_id = public.profile_id()
    )
  );

create policy "Users can view stories"
  on story_views for insert
  with check (
    viewer_id = public.profile_id() and
    exists (
      select 1 from stories where stories.id = story_id
      and (user_id = public.profile_id()
        or exists (
          select 1 from follows
          where following_id = stories.user_id and follower_id = public.profile_id()
        )
      )
    )
  );

-- Hashtags
alter table hashtags enable row level security;

create policy "Hashtags are viewable by everyone"
  on hashtags for select
  using (true);

create policy "Authenticated users can create hashtags"
  on hashtags for insert
  with check (true);

-- Post Hashtags
alter table post_hashtags enable row level security;

create policy "Post hashtags are viewable by everyone"
  on post_hashtags for select
  using (true);

create policy "Users can add hashtags to their posts"
  on post_hashtags for insert
  with check (
    exists (
      select 1 from posts where posts.id = post_id and posts.user_id = public.profile_id()
    )
  );

create policy "Users can remove hashtags from their posts"
  on post_hashtags for delete
  using (
    exists (
      select 1 from posts where posts.id = post_id and posts.user_id = public.profile_id()
    )
  );

-- Reports
alter table reports enable row level security;

create policy "Users can view their own reports"
  on reports for select
  using (reporter_id = public.profile_id());

create policy "Users can create reports"
  on reports for insert
  with check (reporter_id = public.profile_id());

-- ============================================================
-- STORAGE BUCKETS
-- ============================================================

insert into storage.buckets (id, name, public)
values
  ('avatars', 'avatars', true),
  ('post-media', 'post-media', true),
  ('story-media', 'story-media', true)
on conflict (id) do nothing;

-- Avatars bucket: owner can upload/update/delete, everyone can view
create policy "Avatar images are publicly accessible"
  on storage.objects for select
  using (bucket_id = 'avatars');

create policy "Users can upload their own avatar"
  on storage.objects for insert
  with check (
    bucket_id = 'avatars' and
    auth.role() = 'authenticated' and
    (storage.foldername(name))[1] = public.profile_id()::text
  );

create policy "Users can update their own avatar"
  on storage.objects for update
  using (
    bucket_id = 'avatars' and
    auth.role() = 'authenticated' and
    (storage.foldername(name))[1] = public.profile_id()::text
  );

create policy "Users can delete their own avatar"
  on storage.objects for delete
  using (
    bucket_id = 'avatars' and
    auth.role() = 'authenticated' and
    (storage.foldername(name))[1] = public.profile_id()::text
  );

-- Post media bucket: everyone can view, post owners can upload/delete
create policy "Post media is publicly accessible"
  on storage.objects for select
  using (bucket_id = 'post-media');

create policy "Users can upload post media"
  on storage.objects for insert
  with check (
    bucket_id = 'post-media' and
    auth.role() = 'authenticated' and
    (storage.foldername(name))[1] = public.profile_id()::text
  );

create policy "Users can delete their own post media"
  on storage.objects for delete
  using (
    bucket_id = 'post-media' and
    auth.role() = 'authenticated' and
    (storage.foldername(name))[1] = public.profile_id()::text
  );

-- Story media bucket: everyone can view, story creators can upload/delete
create policy "Story media is publicly accessible"
  on storage.objects for select
  using (bucket_id = 'story-media');

create policy "Users can upload story media"
  on storage.objects for insert
  with check (
    bucket_id = 'story-media' and
    auth.role() = 'authenticated' and
    (storage.foldername(name))[1] = public.profile_id()::text
  );

create policy "Users can delete their own story media"
  on storage.objects for delete
  using (
    bucket_id = 'story-media' and
    auth.role() = 'authenticated' and
    (storage.foldername(name))[1] = public.profile_id()::text
  );
