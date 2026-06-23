import { supabase } from "@/lib/supabase";

type NotificationType = "like" | "comment" | "follow";

export async function createNotification(params: {
  userId: string;
  type: NotificationType;
  senderId: string;
  postId?: string;
}) {
  if (params.userId === params.senderId) return;

  await supabase.from("notifications").insert({
    user_id: params.userId,
    type: params.type,
    sender_id: params.senderId,
    post_id: params.postId ?? null,
  });
}
