import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { useAuth } from "@clerk/expo";
import { supabase, uploadFile } from "@/lib/supabase";
import { useAuthStore } from "@/store/auth-store";

export default function CreateScreen() {
  const { userId } = useAuth();
  const profile = useAuthStore((s) => s.profile);
  const router = useRouter();
  const [images, setImages] = useState<ImagePicker.ImagePickerAsset[]>([]);
  const [caption, setCaption] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const pickImages = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsMultipleSelection: true,
      quality: 0.8,
    });

    if (!result.canceled) {
      setImages(result.assets);
    }
  };

  const handleShare = async () => {
    if (!images.length || !userId || !profile) {
      setError("Missing user profile — try signing out and back in");
      return;
    }
    setUploading(true);
    setError("");

    try {
      const mediaUrls: string[] = [];

      for (let i = 0; i < images.length; i++) {
        const uri = images[i].uri;
        const ext = uri.split(".").pop() || "jpg";
        const fileName = `${Date.now()}_${i}.${ext}`;
        const filePath = `${userId}/${fileName}`;

        const publicUrl = await uploadFile(
          "post-media",
          filePath,
          uri,
          `image/${ext}`,
        );

        mediaUrls.push(publicUrl);
      }

      const { data: post, error: postError } = await supabase
        .from("posts")
        .insert({ user_id: profile.id, caption: caption || null })
        .select()
        .single();

      if (postError) throw postError;

      const mediaInserts = mediaUrls.map((url, i) => ({
        post_id: post.id,
        url,
        type: "image" as const,
        sort_order: i,
      }));

      const { error: mediaError } = await supabase
        .from("post_media")
        .insert(mediaInserts);

      if (mediaError) throw mediaError;

      router.replace("/(tabs)");
    } catch (err: any) {
      const msg = err?.message ?? err?.toString() ?? "Upload failed";
      console.error("Create post failed:", err);
      setError(msg);
    } finally {
      setUploading(false);
    }
  };

  if (images.length > 0) {
    return (
      <View className="flex-1 bg-black pt-14">
        <View className="flex-row items-center justify-between px-4 pb-3">
          <TouchableOpacity onPress={() => setImages([])}>
            <Text className="text-white text-lg">Back</Text>
          </TouchableOpacity>
          <Text className="text-white font-semibold text-lg">New Post</Text>
          <TouchableOpacity onPress={handleShare} disabled={uploading}>
            {uploading ? (
              <ActivityIndicator color="#3b82f6" size="small" />
            ) : (
              <Text className="text-blue-500 font-semibold text-lg">Share</Text>
            )}
          </TouchableOpacity>
        </View>

        {error ? (
          <Text className="text-red-500 text-sm px-4 pb-2">{error}</Text>
        ) : null}

        <ScrollView className="flex-1">
          <Image
            source={{ uri: images[0].uri }}
            className="w-full aspect-square bg-zinc-900"
            resizeMode="cover"
          />

          {images.length > 1 ? (
            <ScrollView horizontal className="px-4 mt-3" showsHorizontalScrollIndicator={false}>
              {images.map((img, i) => (
                <Image
                  key={i}
                  source={{ uri: img.uri }}
                  className="w-16 h-16 rounded-lg mr-2 bg-zinc-800"
                />
              ))}
            </ScrollView>
          ) : null}

          <TextInput
            className="text-white text-base px-4 mt-4 min-h-[80px]"
            placeholder="Write a caption..."
            placeholderTextColor="#6b7280"
            value={caption}
            onChangeText={setCaption}
            multiline
          />
        </ScrollView>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-black justify-center items-center px-6">
      <Text className="text-white text-2xl font-bold mb-2">Create Post</Text>
      <Text className="text-gray-400 mb-8 text-center">
        Select photos from your gallery to share
      </Text>

      <TouchableOpacity
        className="bg-blue-500 rounded-xl py-3.5 px-8 items-center"
        onPress={pickImages}
      >
        <Text className="text-white font-semibold text-base">
          Select from Gallery
        </Text>
      </TouchableOpacity>
    </View>
  );
}
