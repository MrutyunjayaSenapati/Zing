import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useComments, useAddComment, useDeleteComment } from "@/features/comments/use-comments";
import { useAuthStore } from "@/store/auth-store";

export default function CommentsScreen() {
  const { postId, postUserId } = useLocalSearchParams<{ postId: string; postUserId: string }>();
  const router = useRouter();
  const profile = useAuthStore((s) => s.profile);

  const { data: comments, isPending } = useComments(postId);
  const addComment = useAddComment(postId, postUserId);
  const deleteComment = useDeleteComment(postId);

  const [content, setContent] = useState("");

  const handleSubmit = () => {
    if (!content.trim()) return;
    addComment.mutate(content.trim(), {
      onSuccess: () => setContent(""),
    });
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-black"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
    >
      <View className="flex-row items-center px-4 pt-14 pb-3 border-b border-zinc-800">
        <TouchableOpacity onPress={() => router.back()}>
          <Text className="text-white text-lg">Back</Text>
        </TouchableOpacity>
        <Text className="text-white font-semibold text-lg flex-1 text-center mr-8">
          Comments
        </Text>
      </View>

      {isPending ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#fff" />
        </View>
      ) : (
        <FlatList
          className="flex-1 px-4"
          data={comments ?? []}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View className="flex-row py-3">
              <View className="w-8 h-8 rounded-full bg-zinc-800 overflow-hidden mr-3">
                {item.user?.avatar_url ? (
                  <Image source={{ uri: item.user.avatar_url }} className="w-full h-full" />
                ) : null}
              </View>
              <View className="flex-1">
                <View className="flex-row items-center gap-2">
                  <Text className="text-white font-semibold text-sm">
                    {item.user?.username ?? "unknown"}
                  </Text>
                  <Text className="text-gray-600 text-xs">
                    {getTimeAgo(item.created_at)}
                  </Text>
                </View>
                <Text className="text-white text-sm mt-0.5">{item.content}</Text>
              </View>
              {item.user_id === profile?.id ? (
                <TouchableOpacity
                  onPress={() => deleteComment.mutate(item.id)}
                  className="ml-2"
                >
                  <Text className="text-gray-500 text-xs">Delete</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          )}
          ListEmptyComponent={
            <View className="items-center justify-center pt-16">
              <Text className="text-gray-500 text-lg">No comments yet</Text>
            </View>
          }
        />
      )}

      <View className="flex-row items-center border-t border-zinc-800 px-4 py-3">
        <TextInput
          className="flex-1 text-white bg-zinc-900 rounded-full px-4 py-2 mr-2"
          placeholder="Add a comment..."
          placeholderTextColor="#6b7280"
          value={content}
          onChangeText={setContent}
        />
        <TouchableOpacity onPress={handleSubmit} disabled={!content.trim() || addComment.isPending}>
          <Text
            className={`font-semibold text-base ${
              content.trim() ? "text-blue-500" : "text-gray-600"
            }`}
          >
            Post
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

function getTimeAgo(date: string): string {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}
