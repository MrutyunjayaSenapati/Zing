import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/store/auth-store";
import { createNotification } from "@/lib/notifications";

export function useLike() {
  const queryClient = useQueryClient();
  const profile = useAuthStore((s) => s.profile);

  return useMutation({
    mutationFn: async ({
      postId,
      postUserId,
      isLiked,
    }: {
      postId: string;
      postUserId: string;
      isLiked: boolean;
    }) => {
      if (!profile) throw new Error("Not authenticated");

      if (isLiked) {
        const { error } = await supabase
          .from("likes")
          .delete()
          .eq("user_id", profile.id)
          .eq("post_id", postId);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("likes")
          .insert({ user_id: profile.id, post_id: postId });
        if (error) throw error;

        await createNotification({
          userId: postUserId,
          type: "like",
          senderId: profile.id,
          postId,
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["feed"] });
    },
  });
}
