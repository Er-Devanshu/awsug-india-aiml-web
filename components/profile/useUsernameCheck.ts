"use client";
/* Live username check, copied from components/auth/WelcomeForm.tsx (same RPC, same rules, same wording).
   Asks the database whether a username is free about 400 ms after typing stops. In the preview it never asks. */
import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { normaliseUsername, usernameProblem } from "@/lib/welcome";

export type Check = { state: "idle" | "checking" | "free" | "taken" | "invalid" | "unknown"; text: string };

export function useUsernameCheck(value: string, current: string, preview = false): Check {
  const [check, setCheck] = useState<Check>({ state: "idle", text: "" });
  const seq = useRef(0);
  useEffect(() => {
    const u = normaliseUsername(value);
    const id = ++seq.current;
    if (!u) { setCheck({ state: "idle", text: "" }); return; }
    const problem = usernameProblem(u);
    if (problem) { setCheck({ state: "invalid", text: problem }); return; }
    if (current && u === current) { setCheck({ state: "free", text: "That's your username already." }); return; }
    if (preview) { setCheck({ state: "unknown", text: "Usernames aren't checked in the preview." }); return; }
    setCheck({ state: "checking", text: "Checking…" });
    const t = setTimeout(async () => {
      const { data, error } = await createClient().rpc("is_username_available", { p_username: u });
      if (id !== seq.current) return;
      if (error || typeof data !== "boolean") setCheck({ state: "unknown", text: "We couldn't check just now. We'll check again when you save." });
      else setCheck(data ? { state: "free", text: `${u} is free.` } : { state: "taken", text: `${u} is taken. Please try another.` });
    }, 400);
    return () => clearTimeout(t);
  }, [value, current, preview]);
  return check;
}
