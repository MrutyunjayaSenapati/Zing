import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { useSignUp } from "@clerk/expo/legacy";
import { useAuth } from "@clerk/expo";
import { supabase, setSupabaseSession } from "@/lib/supabase";

export default function RegisterScreen() {
  const { getToken } = useAuth();
  const { signUp, setActive, isLoaded } = useSignUp();
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showCodeInput, setShowCodeInput] = useState(false);

  const handleSignUp = async () => {
    if (!isLoaded || !signUp) return;
    setLoading(true);
    setError("");

    try {
      const result = await signUp.create({
        emailAddress: email,
        password,
        username,
      });

      if (result.status === "missing_requirements") {
        await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
        setShowCodeInput(true);
      }
    } catch (err: any) {
      setError(err.errors?.[0]?.message ?? "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    if (!isLoaded || !signUp) return;
    setLoading(true);
    setError("");

    try {
      const result = await signUp.attemptEmailAddressVerification({ code });
      if (result.status === "complete") {
        await setActive({ session: result.createdSessionId });

        try {
          const token = await getToken();
          if (token) await setSupabaseSession(token);
        } catch {}

        try {
          if (signUp.createdUserId) {
            await supabase.from("profiles").insert({
              clerk_id: signUp.createdUserId,
              username,
            });
          }
        } catch (e: any) {
          console.warn("Profile creation (may need migration):", e.message);
        }

        router.replace("/(tabs)");
      }
    } catch (err: any) {
      setError(err.errors?.[0]?.message ?? "Verification failed");
    } finally {
      setLoading(false);
    }
  };

  if (showCodeInput) {
    return (
      <View className="flex-1 bg-black justify-center px-6">
        <Text className="text-white text-4xl font-bold mb-2">Verify Email</Text>
        <Text className="text-gray-400 text-lg mb-8">
          Enter the verification code sent to {email}
        </Text>

        {error ? <Text className="text-red-500 mb-4 text-sm">{error}</Text> : null}

        <TextInput
          className="bg-zinc-900 text-white rounded-xl px-4 py-3.5 mb-6 text-center text-2xl tracking-widest"
          placeholder="000000"
          placeholderTextColor="#6b7280"
          keyboardType="number-pad"
          value={code}
          onChangeText={setCode}
          maxLength={6}
        />

        <TouchableOpacity
          className="bg-blue-500 rounded-xl py-3.5 items-center mb-4"
          onPress={handleVerify}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="text-white font-semibold text-base">Verify</Text>
          )}
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-black justify-center px-6">
      <Text className="text-white text-4xl font-bold mb-2">Create Account</Text>
      <Text className="text-gray-400 text-lg mb-8">Join Zing today</Text>

      {error ? <Text className="text-red-500 mb-4 text-sm">{error}</Text> : null}

      <TextInput
        className="bg-zinc-900 text-white rounded-xl px-4 py-3.5 mb-4"
        placeholder="Username"
        placeholderTextColor="#6b7280"
        autoCapitalize="none"
        value={username}
        onChangeText={setUsername}
      />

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
        onPress={handleSignUp}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text className="text-white font-semibold text-base">Create Account</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.push("/(auth)/login")}>
        <Text className="text-gray-400 text-center">
          Already have an account?{" "}
          <Text className="text-blue-500 font-semibold">Sign In</Text>
        </Text>
      </TouchableOpacity>
    </View>
  );
}
