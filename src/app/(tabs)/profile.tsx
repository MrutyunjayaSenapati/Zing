import { View, Text, TouchableOpacity, FlatList, Image } from "react-native";
import { useRouter } from "expo-router";
import { useUser, useClerk } from "@clerk/expo";
import { useAuthStore } from "@/store/auth-store";

export default function ProfileScreen() {
  const { user } = useUser();
  const { signOut } = useClerk();
  const router = useRouter();
  const profile = useAuthStore((s) => s.profile);

  const avatarUrl = profile?.avatar_url || user?.imageUrl;
  const displayName =
    profile?.full_name ||
    user?.fullName ||
    profile?.username ||
    user?.username ||
    "User";

  return (
    <View className="flex-1 bg-black">
      <FlatList
        data={[]}
        keyExtractor={() => "placeholder"}
        renderItem={() => null}
        ListHeaderComponent={
          <View className="px-4 pt-14">
            <View className="flex-row items-center mb-6">
              <View className="w-20 h-20 rounded-full bg-zinc-800 overflow-hidden mr-4">
                {avatarUrl ? (
                  <Image source={{ uri: avatarUrl }} className="w-full h-full" />
                ) : null}
              </View>

              <View className="flex-1 flex-row justify-around">
                <View className="items-center">
                  <Text className="text-white text-lg font-bold">
                    {profile?.posts_count ?? 0}
                  </Text>
                  <Text className="text-gray-400 text-sm">Posts</Text>
                </View>
                <TouchableOpacity
                  className="items-center"
                  onPress={() =>
                    router.push(
                      `/(modals)/follow-list?userId=${profile?.id}&type=followers`
                    )
                  }
                >
                  <Text className="text-white text-lg font-bold">
                    {profile?.followers_count ?? 0}
                  </Text>
                  <Text className="text-gray-400 text-sm">Followers</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  className="items-center"
                  onPress={() =>
                    router.push(
                      `/(modals)/follow-list?userId=${profile?.id}&type=following`
                    )
                  }
                >
                  <Text className="text-white text-lg font-bold">
                    {profile?.following_count ?? 0}
                  </Text>
                  <Text className="text-gray-400 text-sm">Following</Text>
                </TouchableOpacity>
              </View>
            </View>

            <Text className="text-white font-semibold text-base mb-1">
              {displayName}
            </Text>
            {profile?.bio ? (
              <Text className="text-gray-300 mb-4">{profile.bio}</Text>
            ) : null}

            <TouchableOpacity
              className="bg-zinc-800 rounded-lg py-2.5 items-center mb-2"
              onPress={() => router.push("/(modals)/edit-profile")}
            >
              <Text className="text-white font-semibold text-sm">Edit Profile</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="bg-zinc-800 rounded-lg py-2.5 items-center mb-6"
              onPress={() => router.push("/(modals)/saved" as any)}
            >
              <Text className="text-white font-semibold text-sm">Saved Posts</Text>
            </TouchableOpacity>

            <View className="border-t border-zinc-800 pt-4 mb-4">
              <Text className="text-white font-semibold text-sm text-center">
                No posts yet
              </Text>
            </View>
          </View>
        }
        ListFooterComponent={
          <TouchableOpacity
            className="mx-4 mb-8 bg-zinc-900 rounded-lg py-3 items-center"
            onPress={() => {
              signOut();
              router.replace("/(auth)/login");
            }}
          >
            <Text className="text-red-500 font-semibold">Sign Out</Text>
          </TouchableOpacity>
        }
      />
    </View>
  );
}
