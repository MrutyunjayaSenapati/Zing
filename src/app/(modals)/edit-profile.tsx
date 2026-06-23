import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  ScrollView,
} from "react-native";
import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { supabase, uploadFile } from "@/lib/supabase";
import { useAuthStore } from "@/store/auth-store";

export default function EditProfileScreen() {
  const router = useRouter();
  const profile = useAuthStore((s) => s.profile);
  const setProfile = useAuthStore((s) => s.setProfile);

  const [username, setUsername] = useState(profile?.username ?? "");
  const [fullName, setFullName] = useState(profile?.full_name ?? "");
  const [bio, setBio] = useState(profile?.bio ?? "");
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url ?? "");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled && result.assets[0]) {
      setLoading(true);
      try {
        const uri = result.assets[0].uri;
        const ext = uri.split(".").pop() || "jpg";
        const filePath = `${profile?.id}/avatar.${ext}`;

        const publicUrl = await uploadFile(
          "avatars",
          filePath,
          uri,
          `image/${ext}`,
        );

        setAvatarUrl(publicUrl);
      } catch (err: any) {
        setError(err.message ?? "Failed to upload image");
      } finally {
        setLoading(false);
      }
    }
  };

  const handleSave = async () => {
    if (!profile) return;
    setSaving(true);
    setError("");

    try {
      const updates: Record<string, any> = {};
      if (username !== profile.username) updates.username = username;
      if (fullName !== (profile.full_name ?? "")) updates.full_name = fullName;
      if (bio !== (profile.bio ?? "")) updates.bio = bio;
      if (avatarUrl !== (profile.avatar_url ?? "")) updates.avatar_url = avatarUrl;

      if (Object.keys(updates).length === 0) {
        router.back();
        return;
      }

      const { data, error: updateError } = await supabase
        .from("profiles")
        .update(updates)
        .eq("id", profile.id)
        .select()
        .single();

      if (updateError) throw updateError;

      setProfile(data as any);
      router.back();
    } catch (err: any) {
      setError(err.message ?? "Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView className="flex-1 bg-black pt-14 px-4">
      <View className="flex-row items-center justify-between mb-6">
        <TouchableOpacity onPress={() => router.back()}>
          <Text className="text-white text-lg">Cancel</Text>
        </TouchableOpacity>
        <Text className="text-white font-semibold text-lg">Edit Profile</Text>
        <TouchableOpacity onPress={handleSave} disabled={saving}>
          {saving ? (
            <ActivityIndicator color="#3b82f6" size="small" />
          ) : (
            <Text className="text-blue-500 font-semibold text-lg">Save</Text>
          )}
        </TouchableOpacity>
      </View>

      {error ? (
        <Text className="text-red-500 mb-4 text-sm text-center">{error}</Text>
      ) : null}

      <View className="items-center mb-8">
        <TouchableOpacity onPress={pickImage} disabled={loading}>
          <View className="w-24 h-24 rounded-full bg-zinc-800 overflow-hidden items-center justify-center">
            {avatarUrl ? (
              <Image source={{ uri: avatarUrl }} className="w-full h-full" />
            ) : (
              <Text className="text-gray-500 text-sm">Add Photo</Text>
            )}
          </View>
        </TouchableOpacity>
        {loading && <ActivityIndicator color="#3b82f6" className="mt-2" />}
      </View>

      <Text className="text-gray-400 text-xs uppercase tracking-wide mb-1">
        Username
      </Text>
      <TextInput
        className="bg-zinc-900 text-white rounded-xl px-4 py-3 mb-4"
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
      />

      <Text className="text-gray-400 text-xs uppercase tracking-wide mb-1">
        Full Name
      </Text>
      <TextInput
        className="bg-zinc-900 text-white rounded-xl px-4 py-3 mb-4"
        value={fullName}
        onChangeText={setFullName}
        placeholder="Add your full name"
        placeholderTextColor="#6b7280"
      />

      <Text className="text-gray-400 text-xs uppercase tracking-wide mb-1">Bio</Text>
      <TextInput
        className="bg-zinc-900 text-white rounded-xl px-4 py-3 mb-8 min-h-[80px]"
        value={bio}
        onChangeText={setBio}
        multiline
        numberOfLines={3}
        placeholder="Add your bio"
        placeholderTextColor="#6b7280"
      />
    </ScrollView>
  );
}
