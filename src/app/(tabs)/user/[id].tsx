import { useState } from "react";
import { View, Text, FlatList, Image, TouchableOpacity, ActivityIndicator } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/store/auth-store";
import { useFollow } from "@/features/follow/use-follow";
import type { Profile } from "@/types";

export default function UserProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const myProfile = useAuthStore((s) => s.profile);
  const followMutation = useFollow();

  const { data: user, isPending } = useQuery({
    queryKey: ["profile", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", id)
        .single();
      if (error) throw error;
      return data as Profile;
    },
  });

  const { data: isFollowing } = useQuery({
    queryKey: ["is-following", id],
    enabled: !!myProfile,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("follows")
        .select("id")
        .eq("follower_id", myProfile!.id)
        .eq("following_id", id)
        .maybeSingle();
      if (error) throw error;
      return !!data;
    },
  });

  if (isPending || !user) {
    return (
      <View className="flex-1 bg-black items-center justify-center">
        <ActivityIndicator color="#fff" size="large" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-black">
      <FlatList
        data={[]}
        keyExtractor={() => "placeholder"}
        renderItem={() => null}
        ListHeaderComponent={
          <View className="px-4 pt-14">
            <TouchableOpacity onPress={() => router.back()} className="mb-4">
              <Text className="text-white text-lg">Back</Text>
            </TouchableOpacity>

            <View className="flex-row items-center mb-6">
              <View className="w-20 h-20 rounded-full bg-zinc-800 overflow-hidden mr-4">
                {user.avatar_url ? (
                  <Image source={{ uri: user.avatar_url }} className="w-full h-full" />
                ) : null}
              </View>

              <View className="flex-1 flex-row justify-around">
                <View className="items-center">
                  <Text className="text-white text-lg font-bold">{user.posts_count}</Text>
                  <Text className="text-gray-400 text-sm">Posts</Text>
                </View>
                <TouchableOpacity
                  className="items-center"
                  onPress={() =>
                    router.push(`/(modals)/follow-list?userId=${user.id}&type=followers`)
                  }
                >
                  <Text className="text-white text-lg font-bold">{user.followers_count}</Text>
                  <Text className="text-gray-400 text-sm">Followers</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  className="items-center"
                  onPress={() =>
                    router.push(`/(modals)/follow-list?userId=${user.id}&type=following`)
                  }
                >
                  <Text className="text-white text-lg font-bold">{user.following_count}</Text>
                  <Text className="text-gray-400 text-sm">Following</Text>
                </TouchableOpacity>
              </View>
            </View>

            <Text className="text-white font-semibold text-base mb-1">
              {user.full_name || user.username}
            </Text>
            {user.bio ? <Text className="text-gray-300 mb-4">{user.bio}</Text> : null}

            {myProfile?.id !== user.id && (
              <TouchableOpacity
                className={`rounded-lg py-2.5 items-center mb-6 ${
                  isFollowing ? "bg-zinc-800" : "bg-blue-500"
                }`}
                onPress={() =>
                  followMutation.mutate({
                    targetUserId: user.id,
                    isFollowing: !!isFollowing,
                  })
                }
              >
                <Text className="text-white font-semibold text-sm">
                  {isFollowing ? "Following" : "Follow"}
                </Text>
              </TouchableOpacity>
            )}

            <View className="border-t border-zinc-800 pt-4 mb-4">
              <Text className="text-white font-semibold text-sm text-center">
                No posts yet
              </Text>
            </View>
          </View>
        }
      />
    </View>
  );
}
