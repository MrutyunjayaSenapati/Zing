import { View, Text, FlatList, Image, TouchableOpacity, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { useNotifications } from "@/features/notifications/use-notifications";

export default function NotificationsScreen() {
  const router = useRouter();
  const { data: notifications, isPending } = useNotifications();

  return (
    <View className="flex-1 bg-black">
      <Text className="text-white text-xl font-bold px-4 pt-14 pb-2">
        Notifications
      </Text>

      {isPending ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#fff" />
        </View>
      ) : (
        <FlatList
          data={notifications ?? []}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity
              className="flex-row items-center px-4 py-3"
              onPress={() => {
                if (item.post_id) {
                  router.push(
                    `/(modals)/comments?postId=${item.post_id}`
                  );
                }
              }}
            >
              <View className="w-10 h-10 rounded-full bg-zinc-800 overflow-hidden mr-3">
                {item.sender?.avatar_url ? (
                  <Image source={{ uri: item.sender.avatar_url }} className="w-full h-full" />
                ) : null}
              </View>
              <View className="flex-1">
                <Text className="text-white text-sm">
                  <Text className="font-semibold">
                    {item.sender?.username ?? "unknown"}{" "}
                  </Text>
                  {item.type === "like" && "liked your post"}
                  {item.type === "comment" && "commented on your post"}
                  {item.type === "follow" && "started following you"}
                </Text>
              </View>
              {!item.read ? <View className="w-2 h-2 rounded-full bg-blue-500 ml-2" /> : null}
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View className="flex-1 items-center justify-center pt-32">
              <Text className="text-gray-500 text-lg">No notifications yet</Text>
            </View>
          }
        />
      )}
    </View>
  );
}
