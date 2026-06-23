export interface Profile {
  id: string;
  clerk_id: string;
  username: string;
  full_name?: string;
  bio?: string;
  avatar_url?: string;
  followers_count: number;
  following_count: number;
  posts_count: number;
  created_at: string;
}

export interface Post {
  id: string;
  user_id: string;
  caption?: string;
  created_at: string;
  user: Profile;
  media: PostMedia[];
  likes_count: number;
  comments_count: number;
  is_liked: boolean;
  is_saved: boolean;
}

export interface PostMedia {
  id: string;
  post_id: string;
  url: string;
  type: "image" | "video";
  order: number;
}

export interface Comment {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  created_at: string;
  user: Profile;
}

export interface Notification {
  id: string;
  user_id: string;
  type: "like" | "comment" | "follow";
  sender_id: string;
  post_id?: string;
  read: boolean;
  created_at: string;
  sender: Profile;
}

export interface Conversation {
  id: string;
  participant_ids: string[];
  last_message?: Message;
  created_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  created_at: string;
  read_at?: string;
}

export interface Story {
  id: string;
  user_id: string;
  media_url: string;
  expires_at: string;
  created_at: string;
  user: Profile;
  viewers: number;
}
