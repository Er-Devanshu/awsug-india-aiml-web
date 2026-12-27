"use client";
/* "Your details": name, username, city, work, AWS experience, topics and LinkedIn. Email is shown but can't be changed here. */
import { useActionState, useState } from "react";
import { saveDetails, type FormState } from "@/app/dashboard/profile/actions";
import {
  CITY_MAX, EXPERIENCE_LABEL, MAX_TOPICS, NAME_MAX, OCCUPATION_LABEL, TOPICS,
  type DetailsField, type Experience, type Occupation,
} from "@/lib/profile";

export type DetailsValues = {
  full_name: string; username: string | null; email: string; city: string | null; occupation: Occupation | null;
  aws_experience: Experience | null; topics: string[] | null; linkedin_url: string | null;
};

function Err({ id, text }: { id: string; text?: string }) {
  return text ? <p id={id} className="au-error db-error" role="alert">{text}</p> : null;
}

export function DetailsForm({ values }: { values: DetailsValues }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveDetails, {});
  const [topics, setTopics] = useState<string[]>(values.topics ?? []);
  const fe = state.fieldErrors ?? {};
  const v = { ...values, ...state.values } as Record<string, string | null | undefined>;
  const dv = (k: keyof NonNullable<FormState["values"]>) => v[k] ?? "";
  const aria = (f: DetailsField) => (fe[f] ? { "aria-invalid": true as const, "aria-describedby": `db-e-${f}` } : {});

  return (
    <section className="db-card" aria-labelledby="db-details-h">
      <h2 id="db-details-h">Your details</h2>
      <form action={action} className="db-form" noValidate>
        <div className="au-field db-field">
          <label htmlFor="db-name">Full name</label>
          <input id="db-name" name="full_name" defaultValue={dv("full_name")} required maxLength={NAME_MAX} autoComplete="name" {...aria("full_name")} />
          <Err id="db-e-full_name" text={fe.full_name} />
        </div>

        <div className="au-field db-field">
          <label htmlFor="db-username">Username</label>
          <input id="db-username" name="username" defaultValue={dv("username")} required minLength={3} maxLength={20}
            pattern="[a-z0-9_]{3,20}" autoCapitalize="none" spellCheck={false} autoComplete="username"
            aria-describedby={fe.username ? "db-e-username db-h-username" : "db-h-username"} aria-invalid={fe.username ? true : undefined} />
          <p id="db-h-username" className="db-hint">3 to 20 lowercase letters, numbers or underscores.</p>
          <Err id="db-e-username" text={fe.username} />
        </div>

        <div className="au-field db-field">
          <label htmlFor="db-email">Email</label>
          <input id="db-email" value={values.email} readOnly aria-describedby="db-h-email" />
          <p id="db-h-email" className="db-hint">This comes from the account you sign in with, so it can&apos;t be changed here.</p>
        </div>

        <div className="au-field db-field">
          <label htmlFor="db-city">City <span className="db-opt">(optional)</span></label>
          <input id="db-city" name="city" defaultValue={dv("city")} maxLength={CITY_MAX} autoComplete="address-level2" {...aria("city")} />
          <Err id="db-e-city" text={fe.city} />
        </div>

        <div className="db-row">
          <div className="au-field db-field">
            <label htmlFor="db-occ">What you do <span className="db-opt">(optional)</span></label>
            <select id="db-occ" name="occupation" defaultValue={dv("occupation")} {...aria("occupation")}>
              <option value="">Choose one</option>
              {Object.entries(OCCUPATION_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
            <Err id="db-e-occupation" text={fe.occupation} />
          </div>
          <div className="au-field db-field">
            <label htmlFor="db-exp">AWS experience <span className="db-opt">(optional)</span></label>
            <select id="db-exp" name="aws_experience" defaultValue={dv("aws_experience")} {...aria("aws_experience")}>
              <option value="">Choose one</option>
              {Object.entries(EXPERIENCE_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
            <Err id="db-e-aws_experience" text={fe.aws_experience} />
          </div>
        </div>

        <fieldset className="db-topics" aria-describedby={fe.topics ? "db-e-topics db-h-topics" : "db-h-topics"}>
          <legend>Topics you like <span className="db-opt">(optional)</span></legend>
          <p id="db-h-topics" className="db-hint">Choose up to {MAX_TOPICS}. {topics.length} chosen.</p>
          <div className="db-chips">
            {TOPICS.map((t) => {
              const on = topics.includes(t);
              return (
                <label key={t} className="db-chip">
                  <input type="checkbox" name="topics" value={t} checked={on} disabled={!on && topics.length >= MAX_TOPICS}
                    onChange={(e) => setTopics((cur) => (e.target.checked ? [...cur, t] : cur.filter((x) => x !== t)))} />
                  <span>{t}</span>
                </label>
              );
            })}
          </div>
          <Err id="db-e-topics" text={fe.topics} />
        </fieldset>

        <div className="au-field db-field">
          <label htmlFor="db-li">LinkedIn profile <span className="db-opt">(optional)</span></label>
          <input id="db-li" name="linkedin_url" type="url" inputMode="url" defaultValue={dv("linkedin_url")}
            placeholder="https://www.linkedin.com/in/your-name" autoCapitalize="none" spellCheck={false}
            aria-describedby={fe.linkedin_url ? "db-e-linkedin_url db-h-li" : "db-h-li"} aria-invalid={fe.linkedin_url ? true : undefined} />
          <p id="db-h-li" className="db-hint">Only a link to your own LinkedIn profile, starting https://www.linkedin.com/in/</p>
          <Err id="db-e-linkedin_url" text={fe.linkedin_url} />
        </div>

        <div className="au-actions db-actions">
          <button type="submit" className="btn btn-hero" disabled={pending}>{pending ? "Saving…" : "Save your details"}</button>
        </div>
        {state.error && <p className="au-error db-error" role="alert">{state.error}</p>}
        {state.ok && <p className="au-ok db-ok" role="status">{state.ok}</p>}
      </form>
    </section>
  );
}
