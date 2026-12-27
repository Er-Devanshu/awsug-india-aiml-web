"use server";
/* Member home: marking notifications as read. Each action checks who is signed in again; the database only lets
   people change their own notifications. */
import { refresh } from "next/cache";
import { viewerForAction } from "@/lib/auth";
import { friendlyError } from "@/lib/auth-errors";

export type NoticeState = { error?: string };

export async function markNotificationRead(_prev: NoticeState, formData: FormData): Promise<NoticeState> {
  const viewer = await viewerForAction();
  if (!viewer) return { error: friendlyError("not_signed_in") };
  const id = String(formData.get("id") ?? "");
  if (!id) return { error: friendlyError(null) };
  const { error } = await viewer.supabase.from("notifications").update({ read_at: new Date().toISOString() }).eq("id", id).is("read_at", null);
  if (error) return { error: friendlyError(error) };
  refresh();
  return {};
}

export async function markAllNotificationsRead(_prev: NoticeState, _formData: FormData): Promise<NoticeState> {
  const viewer = await viewerForAction();
  if (!viewer) return { error: friendlyError("not_signed_in") };
  const { error } = await viewer.supabase.from("notifications").update({ read_at: new Date().toISOString() }).is("read_at", null);
  if (error) return { error: friendlyError(error) };
  refresh();
  return {};
}
