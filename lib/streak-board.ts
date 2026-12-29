/* Reads the public streak board for /results on the server: supabase.rpc("streak_ranking"), parsed by
   parseStreakRanking (lib/streaks.ts, tested there).
   Through the session-aware server client (lib/supabase/server.ts), so the database can mark the signed-in visitor's
   own row (is_me); visitors without a session are anon there. If that call fails (an expired session, say) it is
   tried once more as anon, without cookies. Any failure, or sign-in switched off, → null and the page hides the board.
   Reading cookies makes /results render per request, which this board needs.

   public.streak_ranking() itself (SQL, security definer, granted to anon and authenticated) must:
   - count a two-week period as active when the member did at least one of the four ACTIVITIES in lib/streaks.ts
     (took a quiz, took part in a challenge, wrote a blog, read a blog), not only quizzes and challenges. The database
     owner is updating the function to count all four;
   - list only alive streaks (last active period is this one or the one before, as streakOf in lib/streaks.ts);
   - leave out members who turned off "Show my username on rankings and the streak board" (profiles.show_on_ranking)
     and every team account (admin, community leader, super admin). Team accounts are never part of streaks: not on
     the board, not as the caller’s own row, and a member who takes one of those roles drops out at once. The page
     also drops "your place" for a signed-in team viewer (rankingForViewer and inStreaks in lib/streaks.ts);
   - return usernames only, never names or emails; at most 20 places, ties sharing a place, plus the caller's own row
     when it is outside them (and only if they show on rankings). */
import { createClient } from "./supabase/server";
import { loginEnabled, supabaseEnv } from "./auth-config";
import { parseStreakRanking, type StreakRanking } from "./streaks";

const TIMEOUT = 4000;

async function asAnon(): Promise<unknown> {
  const cfg = supabaseEnv();
  if (!cfg) return null;
  const res = await fetch(`${cfg.url}/rest/v1/rpc/streak_ranking`, {
    method: "POST",
    headers: { apikey: cfg.key, "Content-Type": "application/json" },
    body: "{}",
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT),
  });
  return res.ok ? res.json() : null;
}

export async function loadStreakRanking(): Promise<StreakRanking | null> {
  if (!loginEnabled()) return null;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("streak_ranking").abortSignal(AbortSignal.timeout(TIMEOUT));
    if (!error) return parseStreakRanking(data);
  } catch {
    /* fall through to anon */
  }
  try {
    return parseStreakRanking(await asAnon());
  } catch {
    return null;
  }
}
