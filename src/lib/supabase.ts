import { createClient } from "@supabase/supabase-js";
import { readAsStringAsync } from "expo-file-system/legacy";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? "";
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function setSupabaseSession(clerkToken: string) {
  await supabase.auth.setSession({
    access_token: clerkToken,
    refresh_token: "",
  });
}

/** Upload a file to Supabase storage using ArrayBuffer from base64 (safe on Hermes). */
export async function uploadFile(
  bucket: string,
  filePath: string,
  uri: string,
  contentType: string,
) {
  const base64 = await readAsStringAsync(uri, { encoding: "base64" });

  const binaryStr = atob(base64);
  const bytes = new Uint8Array(binaryStr.length);
  for (let i = 0; i < binaryStr.length; i++) {
    bytes[i] = binaryStr.charCodeAt(i);
  }

  const { error } = await supabase.storage
    .from(bucket)
    .upload(filePath, bytes, { contentType });

  if (error) throw error;

  const { data: urlData } = supabase.storage
    .from(bucket)
    .getPublicUrl(filePath);

  return urlData.publicUrl;
}
