import { useState } from "react";
import { View, Text, Image, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import type { Post } from "@/types";
import { useLike } from "./use-like";
import { useSavePost } from "@/features/saved/use-saved";

interface PostCardProps {
  post: Post;
}

export function PostCard({ post }: PostCardProps) {
  const router = useRouter();
  const [isLiked, setIsLiked] = useState(post.is_liked);
  const [likesCount, setLikesCount] = useState(post.likes_count);
  const [isSaved, setIsSaved] = useState(post.is_saved);
  const likeMutation = useLike();
  const saveMutation = useSavePost();

  const timeAgo = getTimeAgo(post.created_at);
  const mediaUrl = post.media?.[0]?.url;

  const handleLike = () => {
    const newLiked = !isLiked;
    setIsLiked(newLiked);
    setLikesCount((c) => c + (newLiked ? 1 : -1));

    likeMutation.mutate({ postId: post.id, postUserId: post.user_id, isLiked });
  };

  const handleSave = () => {
    const newSaved = !isSaved;
    setIsSaved(newSaved);
    saveMutation.mutate({ postId: post.id, isSaved });
  };

  return (
    <View className="mb-6">
      <View className="flex-row items-center px-4 mb-2">
        <View className="w-8 h-8 rounded-full bg-zinc-800 overflow-hidden mr-3">
          {post.user?.avatar_url ? (
            <Image
              source={{ uri: post.user.avatar_url }}
              className="w-full h-full"
            />
          ) : null}
        </View>
        <Text className="text-white font-semibold text-sm flex-1">
          {post.user?.username ?? "unknown"}
        </Text>
      </View>

      {mediaUrl ? (
        <Image
          source={{ uri: mediaUrl }}
          className="w-full aspect-square bg-zinc-900"
          resizeMode="cover"
        />
      ) : (
        <View className="w-full aspect-square bg-zinc-900 items-center justify-center">
          <Text className="text-gray-600">No media</Text>
        </View>
      )}

      <View className="flex-row items-center px-4 mt-3 gap-4">
        <TouchableOpacity onPress={handleLike}>
          <Text className="text-2xl">{isLiked ? "❤️" : "🤍"}</Text>
        </TouchableOpacity>
        <TouchableOpacity>
          <Text className="text-2xl">💬</Text>
        </TouchableOpacity>
        <TouchableOpacity className="ml-auto" onPress={handleSave}>
          <Text className="text-2xl">{isSaved ? "📁" : "💾"}</Text>
        </TouchableOpacity>
      </View>

      {likesCount > 0 ? (
        <Text className="text-white font-semibold text-sm px-4 mt-1">
          {likesCount} {likesCount === 1 ? "like" : "likes"}
        </Text>
      ) : null}

      <View className="px-4 mt-1 flex-row">
        <Text className="text-white font-semibold text-sm">
          {post.user?.username ?? "unknown"}{" "}
        </Text>
        {post.caption ? (
          <Text className="text-white text-sm flex-1">{post.caption}</Text>
        ) : null}
      </View>

      {post.comments_count > 0 ? (
        <TouchableOpacity onPress={() => router.push(`/(modals)/comments?postId=${post.id}&postUserId=${post.user_id}`)}>
          <Text className="text-gray-500 text-sm px-4 mt-1">
            View all {post.comments_count} comments
          </Text>
        </TouchableOpacity>
      ) : null}

      <Text className="text-gray-600 text-xs px-4 mt-1 uppercase">
        {timeAgo}
      </Text>
    </View>
  );
}

function getTimeAgo(date: string): string {
  const seconds = Math.floor(
    (Date.now() - new Date(date).getTime()) / 1000
  );
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}
