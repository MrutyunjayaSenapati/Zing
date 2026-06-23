import { View, Text, TextInput, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";

export default function ForgotPasswordScreen() {
  const router = useRouter();

  return (
    <View className="flex-1 bg-black justify-center px-6">
      <Text className="text-white text-4xl font-bold mb-2">Reset Password</Text>
      <Text className="text-gray-400 text-lg mb-8">
        Enter your email to receive a reset link
      </Text>

      <TextInput
        className="bg-zinc-900 text-white rounded-xl px-4 py-3.5 mb-6"
        placeholder="Email"
        placeholderTextColor="#6b7280"
        autoCapitalize="none"
        keyboardType="email-address"
      />

      <TouchableOpacity className="bg-blue-500 rounded-xl py-3.5 items-center mb-4">
        <Text className="text-white font-semibold text-base">Send Reset Link</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.back()}>
        <Text className="text-gray-400 text-center">Back to Sign In</Text>
      </TouchableOpacity>
    </View>
  );
}
