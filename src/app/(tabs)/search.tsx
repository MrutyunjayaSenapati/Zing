import { useState } from "react";
import { View, Text, TextInput, FlatList, Image, TouchableOpacity, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { useSearch } from "@/features/search/use-search";

export default function SearchScreen() {
  const [query, setQuery] = useState("");
  const { data: results, isPending } = useSearch(query);
  const router = useRouter();

  return (
    <View className="flex-1 bg-black pt-14 px-4">
      <TextInput
        className="bg-zinc-900 text-white rounded-xl px-4 py-3 mb-4"
        placeholder="Search users..."
        placeholderTextColor="#6b7280"
        value={query}
        onChangeText={setQuery}
        autoCapitalize="none"
        returnKeyType="search"
      />

      {query.length === 0 ? (
        <View className="flex-1 justify-center items-center">
          <Text className="text-gray-500 text-lg">Search for users</Text>
        </View>
      ) : isPending ? (
        <View className="pt-8 items-center">
          <ActivityIndicator color="#fff" />
        </View>
      ) : (
        <FlatList
          data={results ?? []}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity
              className="flex-row items-center py-3"
              onPress={() => router.push(`/(tabs)/user/${item.id}` as any)}
            >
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
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View className="pt-8 items-center">
              <Text className="text-gray-500 text-lg">No users found</Text>
            </View>
          }
        />
      )}
    </View>
  );
}
