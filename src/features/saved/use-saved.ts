import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/store/auth-store";
import type { Post } from "@/types";

export function useSavePost() {
  const queryClient = useQueryClient();
  const profile = useAuthStore((s) => s.profile);

  return useMutation({
    mutationFn: async ({
      postId,
      isSaved,
    }: {
      postId: string;
      isSaved: boolean;
    }) => {
      if (!profile) throw new Error("Not authenticated");

      if (isSaved) {
        const { error } = await supabase
          .from("saved_posts")
          .delete()
          .eq("user_id", profile.id)
          .eq("post_id", postId);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("saved_posts")
          .insert({ user_id: profile.id, post_id: postId });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["saved-posts"] });
    },
  });
}

export function useSavedPosts() {
  const profile = useAuthStore((s) => s.profile);

  return useQuery({
    queryKey: ["saved-posts", profile?.id],
    enabled: !!profile,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("saved_posts")
        .select("post:posts(*, user:profiles!user_id(*), media:post_media(*))")
        .eq("user_id", profile!.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data
        .map((d) => d.post)
        .filter(Boolean) as unknown as Post[];
    },
  });
}
