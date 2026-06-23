import { Stack } from "expo-router";

export default function ModalsLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, presentation: "modal" }}>
      <Stack.Screen name="edit-profile" />
      <Stack.Screen name="comments" />
      <Stack.Screen name="follow-list" />
      <Stack.Screen name="saved" />
    </Stack>
  );
}
