import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { useSignIn } from "@clerk/expo/legacy";

export default function LoginScreen() {
  const { signIn, setActive, isLoaded } = useSignIn();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSignIn = async () => {
    if (!isLoaded || !signIn) return;
    setLoading(true);
    setError("");

    try {
      const result = await signIn.create({
        strategy: "password",
        identifier: email,
        password,
      });

      if (result.status === "complete") {
        await setActive({ session: result.createdSessionId });
        router.replace("/(tabs)");
      }
    } catch (err: any) {
      setError(err.errors?.[0]?.message ?? "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-black justify-center px-6">
      <Text className="text-white text-4xl font-bold mb-2">Zing</Text>
      <Text className="text-gray-400 text-lg mb-8">Sign in to continue</Text>

      {error ? <Text className="text-red-500 mb-4 text-sm">{error}</Text> : null}

      <TextInput
        className="bg-zinc-900 text-white rounded-xl px-4 py-3.5 mb-4"
        placeholder="Email"
        placeholderTextColor="#6b7280"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />

      <TextInput
        className="bg-zinc-900 text-white rounded-xl px-4 py-3.5 mb-6"
        placeholder="Password"
        placeholderTextColor="#6b7280"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <TouchableOpacity
        className="bg-blue-500 rounded-xl py-3.5 items-center mb-4"
        onPress={handleSignIn}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text className="text-white font-semibold text-base">Sign In</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.push("/(auth)/forgot-password")}>
        <Text className="text-gray-400 text-center">Forgot password?</Text>
      </TouchableOpacity>

      <TouchableOpacity className="mt-8" onPress={() => router.push("/(auth)/register")}>
        <Text className="text-gray-400 text-center">
          Don't have an account?{" "}
          <Text className="text-blue-500 font-semibold">Sign Up</Text>
        </Text>
      </TouchableOpacity>
    </View>
  );
}
