"use client";
/* The three sign-in buttons. Each hands over to the provider, which sends people back to /auth/callback. */
import { useRef, useState } from "react";
import { safeNext } from "@/lib/safe-next";
import type { Provider, ProviderState } from "@/lib/providers";

const PROVIDERS: { id: Provider; label: string; icon: React.ReactNode }[] = [
  {
    id: "google", label: "Google",
    icon: <path d="M20 12.2c0-.6-.1-1.2-.2-1.7H12v3.3h4.5a4 4 0 0 1-1.7 2.5v2.1h2.7c1.6-1.5 2.5-3.6 2.5-6.2zM12 20.5c2.3 0 4.2-.8 5.5-2.1l-2.7-2.1c-.7.5-1.7.8-2.8.8-2.2 0-4-1.5-4.7-3.4H4.5v2.2a8.5 8.5 0 0 0 7.5 4.6zM7.3 13.7a5 5 0 0 1 0-3.4V8.1H4.5a8.5 8.5 0 0 0 0 7.8zM12 6.9c1.2 0 2.3.4 3.2 1.3l2.4-2.4A8.5 8.5 0 0 0 4.5 8.1l2.8 2.2C8 8.4 9.8 6.9 12 6.9z" fill="currentColor" />,
  },
  {
    id: "linkedin_oidc", label: "LinkedIn",
    icon: (<><rect x="3.5" y="3.5" width="17" height="17" rx="3" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M8 10.5v6M8 7.6v.1M11.5 16.5v-6M11.5 13.2c0-1.6 1-2.7 2.4-2.7s2.1.9 2.1 2.6v3.4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></>),
  },
  {
    id: "github", label: "GitHub",
    icon: <path d="M12 3a9 9 0 0 0-2.8 17.5c.4.1.6-.2.6-.4v-1.6c-2.5.5-3-1.1-3-1.1-.4-1-1-1.3-1-1.3-.8-.6.1-.6.1-.6.9.1 1.4.9 1.4.9.8 1.4 2.1 1 2.6.8.1-.6.3-1 .6-1.2-2-.2-4.1-1-4.1-4.4 0-1 .4-1.8.9-2.4-.1-.2-.4-1.1.1-2.4 0 0 .8-.2 2.5.9a8.6 8.6 0 0 1 4.5 0c1.7-1.1 2.5-.9 2.5-.9.5 1.3.2 2.2.1 2.4.6.6.9 1.4.9 2.4 0 3.5-2.1 4.2-4.1 4.4.3.3.6.8.6 1.6v2.4c0 .2.2.5.6.4A9 9 0 0 0 12 3z" fill="currentColor" />,
  },
];

export function LoginButtons({ next, providers }: { next: string; providers: ProviderState }) {
  const [busy, setBusy] = useState<Provider | null>(null);
  const [error, setError] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  /* Tell the scene (the .lg wrapper) which button is pointed at or pressed. Decoration only. */
  const hot = (id: Provider | null) => { const lg = box.current?.closest(".lg"); if (lg) id ? lg.setAttribute("data-hot", id) : lg.removeAttribute("data-hot"); };
  const order = [...PROVIDERS].sort((a, b) => Number(providers[b.id]) - Number(providers[a.id]));

  async function go(provider: Provider) {
    setBusy(provider); setError(null); box.current?.closest(".lg")?.setAttribute("data-busy", provider);
    const redirectTo = `${location.origin}/auth/callback?next=${encodeURIComponent(safeNext(next))}`;
    const { createClient } = await import("@/lib/supabase/client"); // loaded on press, not with the page
    const { error: err } = await createClient().auth.signInWithOAuth({ provider, options: { redirectTo } });
    // On success the browser is already leaving for the provider; only a failure lands here.
    if (err) { box.current?.closest(".lg")?.removeAttribute("data-busy"); setBusy(null); setError("We couldn't reach that sign-in service just now. Please try again, or pick another one."); }
  }

  return (
    <div className="au-providers" ref={box}>
      {error && <p className="au-error" role="alert">{error}</p>}
      {order.map((p) => {
        const open = providers[p.id];
        return (
          <button key={p.id} type="button" className={`btn btn-ghost au-provider au-provider-${p.id}${open ? "" : " is-off"}`} onClick={() => go(p.id)}
            onMouseEnter={() => open && hot(p.id)} onMouseLeave={() => hot(null)} onFocus={() => open && hot(p.id)} onBlur={() => hot(null)}
            disabled={busy !== null || !open} aria-busy={busy === p.id}>
            <svg viewBox="0 0 24 24" className="au-provider-ic" aria-hidden="true">{p.icon}</svg>
            <span>{busy === p.id ? `Opening ${p.label}…` : `Continue with ${p.label}`}</span>
            {!open && <small className="au-provider-off">Not open yet</small>}
          </button>
        );
      })}
    </div>
  );
}
