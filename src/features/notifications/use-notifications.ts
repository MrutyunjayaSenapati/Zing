import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/store/auth-store";
import type { Notification } from "@/types";

export function useNotifications() {
  const profile = useAuthStore((s) => s.profile);

  return useQuery({
    queryKey: ["notifications", profile?.id],
    enabled: !!profile,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("notifications")
        .select("*, sender:profiles!sender_id(*)")
        .eq("user_id", profile!.id)
        .order("created_at", { ascending: false })
        .limit(50);

      if (error) throw error;
      return data as unknown as Notification[];
    },
  });
}
