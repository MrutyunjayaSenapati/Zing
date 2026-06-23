import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/store/auth-store";
import { createNotification } from "@/lib/notifications";
import type { Comment } from "@/types";

export function useComments(postId: string) {
  return useQuery({
    queryKey: ["comments", postId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("comments")
        .select("*, user:profiles!user_id(*)")
        .eq("post_id", postId)
        .order("created_at", { ascending: true });

      if (error) throw error;
      return data as unknown as Comment[];
    },
  });
}

export function useAddComment(postId: string, postUserId: string) {
  const queryClient = useQueryClient();
  const profile = useAuthStore((s) => s.profile);

  return useMutation({
    mutationFn: async (content: string) => {
      if (!profile) throw new Error("Not authenticated");

      const { error } = await supabase.from("comments").insert({
        post_id: postId,
        user_id: profile.id,
        content,
      });

      if (error) throw error;

      await createNotification({
        userId: postUserId,
        type: "comment",
        senderId: profile.id,
        postId,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", postId] });
      queryClient.invalidateQueries({ queryKey: ["feed"] });
    },
  });
}

export function useDeleteComment(postId: string) {
  const queryClient = useQueryClient();
  const profile = useAuthStore((s) => s.profile);

  return useMutation({
    mutationFn: async (commentId: string) => {
      if (!profile) throw new Error("Not authenticated");

      const { error } = await supabase
        .from("comments")
        .delete()
        .eq("id", commentId)
        .eq("user_id", profile.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", postId] });
      queryClient.invalidateQueries({ queryKey: ["feed"] });
    },
  });
}
