"use server";
/* Member dashboard: marking a learning pick as started, done, or clearing it. Checks who is signed in again; the
   database function only changes the caller's own progress. */
import { refresh } from "next/cache";
import { viewerForAction } from "@/lib/auth";
import { friendlyError } from "@/lib/auth-errors";

const STATUSES = ["started", "done", "clear"] as const;
export type LearningStatus = (typeof STATUSES)[number];

export async function setLearningProgress(id: string, status: LearningStatus): Promise<{ error?: string }> {
  if (!STATUSES.includes(status)) return { error: friendlyError("choice_required") };
  if (typeof id !== "string" || id.trim() === "" || id.length > 64) return { error: friendlyError("learning_not_found") };
  const viewer = await viewerForAction();
  if (!viewer) return { error: friendlyError("not_signed_in") };
  const { error } = await viewer.supabase.rpc("set_learning_progress", { p_learning_id: id, p_status: status });
  if (error) return { error: friendlyError(error) };
  refresh();
  return {};
}
