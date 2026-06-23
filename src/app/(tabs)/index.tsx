import { View, Text, ActivityIndicator, RefreshControl } from "react-native";
import { FlashList } from "@shopify/flash-list";
import { useFeed } from "@/features/feed/use-feed";
import { PostCard } from "@/features/feed/post-card";

export default function FeedScreen() {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, refetch, isPending } = useFeed();

  const posts = data?.pages.flat() ?? [];

  if (isPending) {
    return (
      <View className="flex-1 bg-black items-center justify-center">
        <ActivityIndicator color="#fff" size="large" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-black">
      <Text className="text-white text-xl font-bold px-4 pt-14 pb-2">Zing</Text>
      <FlashList
        data={posts}
        renderItem={({ item }) => <PostCard post={item} />}
        keyExtractor={(item) => item.id}
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
          }
        }}
        onEndReachedThreshold={0.5}
        refreshControl={
          <RefreshControl
            refreshing={isPending}
            onRefresh={refetch}
            tintColor="#fff"
          />
        }
        ListEmptyComponent={
          <View className="items-center justify-center pt-32">
            <Text className="text-gray-500 text-lg">No posts yet</Text>
            <Text className="text-gray-600 text-sm mt-2">
              Follow users to see their posts in your feed
            </Text>
          </View>
        }
        ListFooterComponent={
          isFetchingNextPage ? (
            <View className="py-4 items-center">
              <ActivityIndicator color="#fff" />
            </View>
          ) : null
        }
      />
    </View>
  );
}
