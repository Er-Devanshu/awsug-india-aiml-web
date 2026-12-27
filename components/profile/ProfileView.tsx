"use client";
/* /dashboard/profile, redesigned. Plain props only, so the real page and the sample preview
   (/dashboard/preview/profile) both render it. All editing state lives here, which lets the card at the top follow
   what is typed. With `preview` set, nothing calls the server or Supabase: saves change local state only and say
   "Saved (preview only)", and Security and Leave are shown but inert.

   Props (exact):
   type ProfileViewProps = {
     profile: {
       full_name: string; username: string | null; email?: string; city: string | null;
       occupation: "student" | "professional" | "other" | null;          // "What you do"
       aws_experience: "new" | "some" | "experienced" | null;
       topics: string[] | null; linkedin_url: string | null; avatar_url: string | null;
       show_on_ranking: boolean; promo_opt_in: boolean; created_at?: string | null;
     };
     role: Role;
     level: number | null;            // my_dashboard overall.level; null hides the badge
     points: number;                  // my_dashboard overall.points, or 0
     completeness?: { filled: number; total: number; missing?: string[] };  // optional; recounted live from saved values
     loginPhoto?: string | null;      // rpc my_login_photo(); shows "Use my GitHub photo" etc. when it differs
     userId?: string | null;          // storage folder for uploads; not needed in preview
     mfa?: { needsIt: boolean };      // defaults to role !== "member"
     preview?: boolean;
   }; */
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { saveAbout, saveLearning, setPromoOptIn, setShowOnRanking } from "@/app/dashboard/profile/actions";
import { friendlyError } from "@/lib/auth-errors";
import { pts } from "@/lib/dashboard";
import { canLead, type Role } from "@/lib/leaders";
import {
  CITY_MAX, EXPERIENCE_LABEL, MAX_TOPICS, NAME_MAX, OCCUPATION_LABEL, TOPICS, completeness as countDetails,
  validateDetails, type DetailsField, type Experience, type Occupation,
} from "@/lib/profile";
import { USERNAME_RULE } from "@/lib/welcome";
import { HexSteps, type Step } from "./HexSteps";
import { LeaveSection } from "./LeaveSection";
import { FieldError, Section, Switch, type Status } from "./parts";
import { PhotoSection } from "./PhotoSection";
import { ProfileCard } from "./ProfileCard";
import { SecuritySection } from "./SecuritySection";
import { useUsernameCheck } from "./useUsernameCheck";

export type ProfileViewData = {
  full_name: string; username: string | null; email?: string; city: string | null;
  occupation: Occupation | null; aws_experience: Experience | null; topics: string[] | null;
  linkedin_url: string | null; avatar_url: string | null; show_on_ranking: boolean; promo_opt_in: boolean;
  created_at?: string | null;
};
export type ProfileViewProps = {
  profile: ProfileViewData; role: Role; level: number | null; points: number;
  completeness?: { filled: number; total: number; missing?: string[] };
  loginPhoto?: string | null; userId?: string | null;
  mfa?: { needsIt: boolean }; preview?: boolean;
};

type About = { full_name: string; username: string; city: string };
type Learn = { occupation: string; aws_experience: string; topics: string[]; linkedin_url: string };
type Key = "about" | "learn" | "seen" | "email";
type Errors = Partial<Record<DetailsField, string>>;

const sameList = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));
const PREVIEW_SAVED = "Saved (preview only)";
const CHECK = "Please check the fields marked above.";

/** Scrolls to a field and puts the cursor in it; for a group (topics) its first choice. */
function jumpTo(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const target = el.matches("input, select, textarea, button, h2") ? el : el.querySelector<HTMLElement>("input:not(:disabled), select, h2") ?? el;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  (el.closest("label, fieldset, .pf-field") ?? el).scrollIntoView({ behavior: still ? "auto" : "smooth", block: "center" });
  target.focus({ preventScroll: true });
}

export function ProfileView({ profile: p, role, level, points, loginPhoto = null, userId = null, mfa, preview = false }: ProfileViewProps) {
  const initialAbout: About = { full_name: p.full_name ?? "", username: p.username ?? "", city: p.city ?? "" };
  const initialLearn: Learn = { occupation: p.occupation ?? "", aws_experience: p.aws_experience ?? "", topics: p.topics ?? [], linkedin_url: p.linkedin_url ?? "" };

  const [about, setAbout] = useState(initialAbout);
  const [aboutSaved, setAboutSaved] = useState(initialAbout);
  const [learn, setLearn] = useState(initialLearn);
  const [learnSaved, setLearnSaved] = useState(initialLearn);
  const [show, setShow] = useState(p.show_on_ranking);
  const [showSaved, setShowSaved] = useState(p.show_on_ranking);
  const [promo, setPromo] = useState(p.promo_opt_in === true);
  const [promoSaved, setPromoSaved] = useState(p.promo_opt_in === true);
  const [avatar, setAvatar] = useState(p.avatar_url);

  const [busy, setBusy] = useState<Partial<Record<Key, boolean>>>({});
  const [status, setStatus] = useState<Partial<Record<Key, Status>>>({});
  const [errors, setErrors] = useState<Errors>({});

  const dirty = {
    about: about.full_name !== aboutSaved.full_name || about.username !== aboutSaved.username || about.city !== aboutSaved.city,
    learn: learn.occupation !== learnSaved.occupation || learn.aws_experience !== learnSaved.aws_experience
      || learn.linkedin_url !== learnSaved.linkedin_url || !sameList(learn.topics, learnSaved.topics),
    seen: show !== showSaved,
    email: promo !== promoSaved,
  };
  const anyDirty = dirty.about || dirty.learn || dirty.seen || dirty.email;

  useEffect(() => {
    if (!anyDirty) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [anyDirty]);

  const check = useUsernameCheck(about.username, aboutSaved.username, preview);

  /* The six details counted by completeness() in lib/profile.ts, same order, counted from saved values so a hexagon
     lights when the detail is really kept. */
  const steps: Step[] = useMemo(() => {
    const saved = {
      city: aboutSaved.city || null, occupation: learnSaved.occupation || null, aws_experience: learnSaved.aws_experience || null,
      topics: learnSaved.topics, linkedin_url: learnSaved.linkedin_url || null, avatar_url: avatar,
    };
    const one = (k: keyof typeof saved) => countDetails({ city: null, occupation: null, aws_experience: null, topics: [], linkedin_url: null, avatar_url: null, [k]: saved[k] }).filled === 1;
    return [
      { key: "city", label: "City", done: one("city"), target: "pf-city" },
      { key: "occupation", label: "What you do", done: one("occupation"), target: "pf-occ" },
      { key: "aws_experience", label: "AWS experience", done: one("aws_experience"), target: "pf-exp" },
      { key: "topics", label: "Topics", done: one("topics"), target: "pf-topics" },
      { key: "linkedin_url", label: "LinkedIn", done: one("linkedin_url"), target: "pf-li" },
      { key: "avatar_url", label: "Photo", done: one("avatar_url"), target: "pf-upload" },
    ];
  }, [aboutSaved.city, learnSaved, avatar]);

  const say = (k: Key, s: Status) => setStatus((cur) => ({ ...cur, [k]: s }));
  const start = (k: Key) => { setBusy((b) => ({ ...b, [k]: true })); say(k, null); };
  const stop = (k: Key) => setBusy((b) => ({ ...b, [k]: false }));
  const fail = (k: Key, e: unknown) => say(k, { kind: "error", text: typeof e === "string" ? e : friendlyError(e) });

  async function saveAboutSection() {
    const local = validateDetails({ full_name: about.full_name, username: about.username, city: about.city });
    const errs: Errors = local.ok ? {} : { full_name: local.errors.full_name, username: local.errors.username, city: local.errors.city };
    if (!errs.username && check.state === "taken") errs.username = check.text;
    setErrors((cur) => ({ ...cur, full_name: errs.full_name, username: errs.username, city: errs.city }));
    if (!local.ok || errs.username) {
      fail("about", CHECK);
      jumpTo(errs.full_name ? "pf-name" : errs.username ? "pf-username" : "pf-city");
      return;
    }
    const tidy: About = { full_name: local.value.full_name, username: local.value.username, city: local.value.city ?? "" };
    if (preview) { setAbout(tidy); setAboutSaved(tidy); say("about", { kind: "ok", text: PREVIEW_SAVED }); return; }
    start("about");
    try {
      const r = await saveAbout(about);
      if (r.error) { setErrors((cur) => ({ ...cur, ...r.fieldErrors })); fail("about", r.error); }
      else {
        const s = r.saved ? { full_name: r.saved.full_name, username: r.saved.username, city: r.saved.city ?? "" } : tidy;
        setAbout(s); setAboutSaved(s); say("about", { kind: "ok", text: r.ok ?? "Saved." });
      }
    } catch (e) { fail("about", e); } finally { stop("about"); }
  }

  async function saveLearnSection() {
    const local = validateDetails({ full_name: "x", username: "member", ...learn });
    const errs: Errors = local.ok ? {} : { occupation: local.errors.occupation, aws_experience: local.errors.aws_experience, topics: local.errors.topics, linkedin_url: local.errors.linkedin_url };
    setErrors((cur) => ({ ...cur, occupation: errs.occupation, aws_experience: errs.aws_experience, topics: errs.topics, linkedin_url: errs.linkedin_url }));
    if (!local.ok) {
      fail("learn", CHECK);
      jumpTo(errs.occupation ? "pf-occ" : errs.aws_experience ? "pf-exp" : errs.topics ? "pf-topics" : "pf-li");
      return;
    }
    const v = local.value;
    const tidy: Learn = { occupation: v.occupation ?? "", aws_experience: v.aws_experience ?? "", topics: v.topics, linkedin_url: v.linkedin_url ?? "" };
    if (preview) { setLearn(tidy); setLearnSaved(tidy); say("learn", { kind: "ok", text: PREVIEW_SAVED }); return; }
    start("learn");
    try {
      const r = await saveLearning(learn);
      if (r.error) { setErrors((cur) => ({ ...cur, ...r.fieldErrors })); fail("learn", r.error); }
      else {
        const s = r.saved ? { occupation: r.saved.occupation ?? "", aws_experience: r.saved.aws_experience ?? "", topics: r.saved.topics, linkedin_url: r.saved.linkedin_url ?? "" } : tidy;
        setLearn(s); setLearnSaved(s); say("learn", { kind: "ok", text: r.ok ?? "Saved." });
      }
    } catch (e) { fail("learn", e); } finally { stop("learn"); }
  }

  async function saveSwitch(k: "seen" | "email") {
    const on = k === "seen" ? show : promo;
    const okText = k === "seen"
      ? (on ? "Your username will be shown on rankings." : "Your username won't be shown on rankings.")
      : (on ? "We'll email you about events, quizzes, challenges and offers." : "We won't email you news and offers.");
    const commit = () => (k === "seen" ? setShowSaved(on) : setPromoSaved(on));
    if (preview) { commit(); say(k, { kind: "ok", text: PREVIEW_SAVED }); return; }
    start(k);
    try {
      const fd = new FormData();
      if (on) fd.set(k === "seen" ? "show_on_ranking" : "promo_opt_in", "on");
      const r = k === "seen" ? await setShowOnRanking({}, fd) : await setPromoOptIn({}, fd);
      if (r.error) fail(k, r.error); else { commit(); say(k, { kind: "ok", text: okText }); }
    } catch (e) { fail(k, e); } finally { stop(k); }
  }

  const aria = (f: DetailsField, hint?: string) => ({
    "aria-invalid": errors[f] ? (true as const) : undefined,
    "aria-describedby": [hint, errors[f] ? `pf-e-${f}` : null].filter(Boolean).join(" ") || undefined,
  });
  const userError = errors.username ?? (check.state === "invalid" || check.state === "taken" ? check.text : undefined);
  const team = role !== "member";

  return (
    <div className="pf">
      <div className="pf-wrap">
        <header className="pf-card pf-top">
          <h1 className="pf-h1">Your profile</h1>
          <ProfileCard name={about.full_name} username={about.username} role={role} level={team ? null : level} createdAt={p.created_at} avatarUrl={avatar} />
          <HexSteps steps={steps} onJump={jumpTo} />
        </header>

        <Section id="pf-about" title="About you" sub="Your full name stays private. Others see your username."
          dirty={dirty.about} saving={busy.about} status={status.about} onSave={saveAboutSection}>
          <div className="pf-field">
            <label htmlFor="pf-name">Full name</label>
            <input id="pf-name" value={about.full_name} onChange={(e) => setAbout({ ...about, full_name: e.target.value })}
              required maxLength={NAME_MAX} autoComplete="name" {...aria("full_name")} />
            <FieldError id="pf-e-full_name" text={errors.full_name} />
          </div>
          <div className="pf-field">
            <label htmlFor="pf-username">Username</label>
            <p id="pf-username-rule" className="pf-hint">{USERNAME_RULE} Shown next to your progress on public rankings and blogs.</p>
            <div className="pf-at">
              <span aria-hidden="true">@</span>
              <input id="pf-username" value={about.username}
                onChange={(e) => { setAbout({ ...about, username: e.target.value.toLowerCase() }); setErrors((c) => ({ ...c, username: undefined })); }}
                required maxLength={20} autoCapitalize="none" spellCheck={false} autoComplete="username"
                aria-invalid={userError ? true : undefined}
                aria-describedby={`pf-username-rule pf-username-live${errors.username ? " pf-e-username" : ""}`} />
            </div>
            <p id="pf-username-live" aria-live="polite"
              className={check.state === "free" ? "pf-live pf-live-ok" : userError && !errors.username ? "pf-live pf-live-err" : "pf-live"}>
              {errors.username ? "" : check.text}
            </p>
            <FieldError id="pf-e-username" text={errors.username} />
          </div>
          {p.email && (
            <div className="pf-field">
              <label htmlFor="pf-email-addr">Email</label>
              <input id="pf-email-addr" value={p.email} readOnly aria-describedby="pf-email-addr-h" />
              <p id="pf-email-addr-h" className="pf-hint">This comes from the account you sign in with, so it can&apos;t be changed here.</p>
            </div>
          )}
          <div className="pf-field">
            <label htmlFor="pf-city">City <span className="pf-opt">(optional)</span></label>
            <input id="pf-city" value={about.city} onChange={(e) => setAbout({ ...about, city: e.target.value })}
              maxLength={CITY_MAX} autoComplete="address-level2" {...aria("city")} />
            <FieldError id="pf-e-city" text={errors.city} />
          </div>
        </Section>

        <Section id="pf-learn" title="Your learning" sub="Helps the team plan events, quizzes and learning picks that suit you."
          dirty={dirty.learn} saving={busy.learn} status={status.learn} onSave={saveLearnSection}>
          <div className="pf-row">
            <div className="pf-field">
              <label htmlFor="pf-occ">What you do <span className="pf-opt">(optional)</span></label>
              <select id="pf-occ" value={learn.occupation} onChange={(e) => setLearn({ ...learn, occupation: e.target.value })} {...aria("occupation")}>
                <option value="">Choose one</option>
                {Object.entries(OCCUPATION_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
              <FieldError id="pf-e-occupation" text={errors.occupation} />
            </div>
            <div className="pf-field">
              <label htmlFor="pf-exp">AWS experience <span className="pf-opt">(optional)</span></label>
              <select id="pf-exp" value={learn.aws_experience} onChange={(e) => setLearn({ ...learn, aws_experience: e.target.value })} {...aria("aws_experience")}>
                <option value="">Choose one</option>
                {Object.entries(EXPERIENCE_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
              <FieldError id="pf-e-aws_experience" text={errors.aws_experience} />
            </div>
          </div>
          <fieldset id="pf-topics" className="pf-topics" aria-describedby={errors.topics ? "pf-topics-h pf-e-topics" : "pf-topics-h"}>
            <legend>Topics you like <span className="pf-opt">(optional)</span></legend>
            <p id="pf-topics-h" className="pf-hint">Choose up to {MAX_TOPICS}. {learn.topics.length} chosen.</p>
            <div className="pf-chips">
              {TOPICS.map((t) => {
                const on = learn.topics.includes(t);
                return (
                  <label key={t} className="pf-chip">
                    <input type="checkbox" value={t} checked={on} disabled={!on && learn.topics.length >= MAX_TOPICS}
                      onChange={(e) => setLearn({ ...learn, topics: e.target.checked ? [...learn.topics, t] : learn.topics.filter((x) => x !== t) })} />
                    <span>{t}</span>
                  </label>
                );
              })}
            </div>
            <FieldError id="pf-e-topics" text={errors.topics} />
          </fieldset>
          <div className="pf-field">
            <label htmlFor="pf-li">LinkedIn profile <span className="pf-opt">(optional)</span></label>
            <input id="pf-li" type="url" inputMode="url" value={learn.linkedin_url} onChange={(e) => setLearn({ ...learn, linkedin_url: e.target.value })}
              placeholder="https://www.linkedin.com/in/your-name" autoCapitalize="none" spellCheck={false} {...aria("linkedin_url", "pf-li-h")} />
            <p id="pf-li-h" className="pf-hint">Only a link to your own LinkedIn profile, starting https://www.linkedin.com/in/</p>
            <FieldError id="pf-e-linkedin_url" text={errors.linkedin_url} />
          </div>
        </Section>

        {team && (
          <section className="pf-card" aria-labelledby="pf-team-h">
            <h2 id="pf-team-h" className="pf-h2">Your team role</h2>
            <p className="pf-sub">You&rsquo;re {role === "admin" ? "an Admin" : role === "super_admin" ? "a Super admin" : "a Community Leader"}. Team accounts aren&rsquo;t ranked, because the team writes the quizzes and challenges.</p>
            <div className="pf-team-links">
              <Link className="btn btn-hero" href={preview ? "/dashboard/preview/admin" : "/admin"}>Open Admin</Link>
              {canLead(role) && <Link className="btn btn-ghost" href={preview ? "/dashboard/preview/leaders" : "/leaders"}>Open Leaders</Link>}
            </div>
            <p className="pf-hint">Both pages ask for a code from your authenticator app every 12 hours. Set it up in Security below.</p>
          </section>
        )}

        {!team && <Section id="pf-seen" title="What others see" sub="Rankings show only your username and points, never your name."
          dirty={dirty.seen} saving={busy.seen} status={status.seen} onSave={() => saveSwitch("seen")}>
          <div className="pf-rank-preview">
            <p id="pf-rank-cap" className="pf-hint">{show ? "Your row in the rankings looks like this:" : "Hidden: others won't see this row."}</p>
            <div className={show ? "pf-rank-row" : "pf-rank-row pf-rank-off"} aria-describedby="pf-rank-cap">
              <span className="pf-rank-place"><span aria-hidden="true">—</span><span className="pf-sr">No place yet</span></span>
              <span className="pf-rank-user">{about.username.trim() || "your_username"}</span>
              <span className="pf-rank-pts">{pts(points)}</span>
            </div>
          </div>
          <Switch id="pf-show" checked={show} onChange={setShow} disabled={busy.seen} label="Show my username on public rankings"
            hint="When this is off, you still see your own progress, but others won't see you on rankings." />
        </Section>}

        <Section id="pf-email" title="Emails" dirty={dirty.email} saving={busy.email} status={status.email} onSave={() => saveSwitch("email")}>
          <Switch id="pf-promo" checked={promo} onChange={setPromo} disabled={busy.email}
            label="Email me about events, quizzes, challenges and offers" hint="You can turn this off whenever you like." />
        </Section>

        <PhotoSection avatarUrl={avatar} name={about.full_name} loginPhoto={loginPhoto} userId={userId} preview={preview} onChange={setAvatar} />

        <SecuritySection needsIt={mfa?.needsIt ?? team} preview={preview} />

        <LeaveSection username={aboutSaved.username || null} preview={preview} />
      </div>
    </div>
  );
}
