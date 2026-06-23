import { View, Text, FlatList, Image, TouchableOpacity, ActivityIndicator } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { Profile } from "@/types";

export default function FollowListScreen() {
  const { userId, type } = useLocalSearchParams<{ userId: string; type: string }>();
  const router = useRouter();
  const isFollowers = type === "followers";

  const { data: users, isPending } = useQuery({
    queryKey: ["follow-list", userId, type],
    queryFn: async () => {
      if (isFollowers) {
        const { data, error } = await supabase
          .from("follows")
          .select("follower:profiles!follower_id(*)")
          .eq("following_id", userId)
          .order("created_at", { ascending: false });

        if (error) throw error;
        return data.map((d) => d.follower) as unknown as Profile[];
      } else {
        const { data, error } = await supabase
          .from("follows")
          .select("following:profiles!following_id(*)")
          .eq("follower_id", userId)
          .order("created_at", { ascending: false });

        if (error) throw error;
        return data.map((d) => d.following) as unknown as Profile[];
      }
    },
  });

  return (
    <View className="flex-1 bg-black">
      <View className="flex-row items-center px-4 pt-14 pb-3 border-b border-zinc-800">
        <TouchableOpacity onPress={() => router.back()}>
          <Text className="text-white text-lg">Back</Text>
        </TouchableOpacity>
        <Text className="text-white font-semibold text-lg flex-1 text-center mr-8">
          {isFollowers ? "Followers" : "Following"}
        </Text>
      </View>

      {isPending ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#fff" />
        </View>
      ) : (
        <FlatList
          data={users ?? []}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View className="flex-row items-center px-4 py-3">
              <View className="w-10 h-10 rounded-full bg-zinc-800 overflow-hidden mr-3">
                {item.avatar_url ? (
                  <Image source={{ uri: item.avatar_url }} className="w-full h-full" />
                ) : null}
              </View>
              <View className="flex-1">
                <Text className="text-white font-semibold text-sm">
                  {item.username}
                </Text>
                {item.full_name ? (
                  <Text className="text-gray-500 text-xs">{item.full_name}</Text>
                ) : null}
              </View>
            </View>
          )}
          ListEmptyComponent={
            <View className="items-center justify-center pt-16">
              <Text className="text-gray-500 text-lg">
                No {isFollowers ? "followers" : "following"} yet
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}
