import { useAuth } from "@clerk/expo";
import { useEffect } from "react";
import { supabase, setSupabaseSession } from "@/lib/supabase";
import { useAuthStore } from "@/store/auth-store";

export function useAuthSync() {
  const { isSignedIn, isLoaded, userId, getToken } = useAuth();
  const { setAuth, clearAuth, setProfile } = useAuthStore();

  useEffect(() => {
    if (!isLoaded) return;

    if (isSignedIn && userId) {
      setAuth(userId);

      const sync = async () => {
        try {
          const token = await getToken();
          if (token) {
            await setSupabaseSession(token);
          }
        } catch {}

        try {
          const { data } = await supabase
            .from("profiles")
            .select("*")
            .eq("clerk_id", userId)
            .single();

          if (data) setProfile(data as any);
        } catch {}
      };

      sync();
    } else {
      supabase.auth.signOut().catch(() => {});
      clearAuth();
    }
  }, [isLoaded, isSignedIn, userId]);
}
