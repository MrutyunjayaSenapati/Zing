import { View, Text, FlatList, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { useSavedPosts } from "@/features/saved/use-saved";
import { PostCard } from "@/features/feed/post-card";

export default function SavedPostsScreen() {
  const router = useRouter();
  const { data: posts, isPending } = useSavedPosts();

  return (
    <View className="flex-1 bg-black">
      <View className="flex-row items-center px-4 pt-14 pb-3 border-b border-zinc-800">
        <Text className="text-white font-semibold text-lg flex-1">Saved</Text>
      </View>

      {isPending ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#fff" size="large" />
        </View>
      ) : (
        <FlatList
          data={posts ?? []}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <PostCard post={item} />}
          ListEmptyComponent={
            <View className="items-center justify-center pt-32">
              <Text className="text-gray-500 text-lg">No saved posts yet</Text>
            </View>
          }
        />
      )}
    </View>
  );
}
