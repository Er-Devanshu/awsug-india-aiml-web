/* Empties a member's photo folder (<user id>/ in the "avatars" storage bucket). Pure over a small bucket interface,
   so it can be tested without Supabase. Returns true when the folder is empty afterwards. */
export type AvatarBucket = {
  list(path: string, opts: { limit: number }): Promise<{ data: { name: string }[] | null; error: unknown }>;
  remove(paths: string[]): Promise<{ error: unknown }>;
};

export async function emptyAvatarFolder(bucket: AvatarBucket, userId: string): Promise<boolean> {
  try {
    for (let round = 0; round < 10; round++) {
      const { data, error } = await bucket.list(userId, { limit: 100 });
      if (error) return false;
      const files = (data ?? []).filter((f) => f.name);
      if (!files.length) return true;
      const { error: rmError } = await bucket.remove(files.map((f) => `${userId}/${f.name}`));
      if (rmError) return false;
    }
    return false;
  } catch {
    return false;
  }
}
