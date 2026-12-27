/* Member dashboard and profile: the fixed choices and the checks for the "Your details" form.
   The database checks the same things; these only give a clear message before anything is sent. */

export const TOPICS = [
  "Machine learning", "Generative AI", "Amazon Bedrock", "Amazon SageMaker AI", "Agents", "Data engineering",
  "MLOps", "Computer vision", "NLP", "Responsible AI", "Serverless", "Career",
] as const;
export const MAX_TOPICS = 10;

export type Occupation = "student" | "professional" | "other";
export type Experience = "new" | "some" | "experienced";

export const OCCUPATION_LABEL: Record<Occupation, string> = { student: "Student", professional: "Working professional", other: "Something else" };
export const EXPERIENCE_LABEL: Record<Experience, string> = { new: "New to AWS", some: "Some experience", experienced: "Experienced" };

export const USERNAME_RE = /^[a-z0-9_]{3,20}$/;
export const NAME_MAX = 100;
export const CITY_MAX = 60;

/** The columns a member may change on their own profile from the "Your details" form. */
export type DetailsUpdate = {
  full_name: string; username: string; city: string | null; occupation: Occupation | null;
  aws_experience: Experience | null; topics: string[]; linkedin_url: string | null;
};

export type DetailsField = keyof DetailsUpdate;
export type DetailsResult = { ok: true; value: DetailsUpdate } | { ok: false; errors: Partial<Record<DetailsField, string>> };

const clean = (v: unknown) => (typeof v === "string" ? v.trim().replace(/\s+/g, " ") : "");

/** Accepts https://www.linkedin.com/in/<name> (also without "www", with a trailing slash or query) and returns the
 *  plain form the database accepts, or null when it isn't a LinkedIn profile link. */
export function normaliseLinkedIn(input: string): string | null {
  const m = input.trim().match(/^(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/([A-Za-z0-9_%-]{2,100})\/?(?:[?#].*)?$/i);
  return m ? `https://www.linkedin.com/in/${m[1]}` : null;
}

/** Checks the "Your details" form. Empty optional fields become null. */
export function validateDetails(input: {
  full_name?: unknown; username?: unknown; city?: unknown; occupation?: unknown;
  aws_experience?: unknown; topics?: unknown; linkedin_url?: unknown;
}): DetailsResult {
  const errors: Partial<Record<DetailsField, string>> = {};

  const full_name = clean(input.full_name);
  if (!full_name) errors.full_name = "Please enter your full name.";
  else if (full_name.length > NAME_MAX) errors.full_name = `Please keep your name under ${NAME_MAX} characters.`;

  const username = clean(input.username).toLowerCase();
  if (!username) errors.username = "Please choose a username.";
  else if (!USERNAME_RE.test(username)) errors.username = "Use 3 to 20 lowercase letters, numbers or underscores.";

  const cityRaw = clean(input.city);
  if (cityRaw.length > CITY_MAX) errors.city = `Please keep your city under ${CITY_MAX} characters.`;

  const occ = clean(input.occupation);
  if (occ && !(occ in OCCUPATION_LABEL)) errors.occupation = "Please pick one of the choices.";
  const exp = clean(input.aws_experience);
  if (exp && !(exp in EXPERIENCE_LABEL)) errors.aws_experience = "Please pick one of the choices.";

  const picked = Array.isArray(input.topics) ? input.topics.map(clean) : [];
  const topics = TOPICS.filter((t) => picked.includes(t));
  if (picked.some((t) => !(TOPICS as readonly string[]).includes(t))) errors.topics = "Please pick topics from the list.";
  else if (topics.length > MAX_TOPICS) errors.topics = `Please pick up to ${MAX_TOPICS} topics.`;

  const liRaw = clean(input.linkedin_url);
  const linkedin_url = liRaw ? normaliseLinkedIn(liRaw) : null;
  if (liRaw && !linkedin_url) errors.linkedin_url = "Please use your LinkedIn profile link, like https://www.linkedin.com/in/your-name";

  if (Object.keys(errors).length) return { ok: false, errors };
  return {
    ok: true,
    value: {
      full_name, username, city: cityRaw || null, occupation: (occ || null) as Occupation | null,
      aws_experience: (exp || null) as Experience | null, topics, linkedin_url,
    },
  };
}

/** The six optional details counted on the dashboard. */
export function completeness(p: {
  city: string | null; occupation: string | null; aws_experience: string | null;
  topics: string[] | null; linkedin_url: string | null; avatar_url: string | null;
}): { filled: number; total: number } {
  const checks = [!!p.city?.trim(), !!p.occupation, !!p.aws_experience, (p.topics?.length ?? 0) > 0, !!p.linkedin_url, !!p.avatar_url];
  return { filled: checks.filter(Boolean).length, total: checks.length };
}

export const firstName = (fullName: string | null | undefined) => (fullName ?? "").trim().split(/\s+/)[0] || "there";

/** What the person types to confirm deleting their account: their username, or "delete" if they have none. */
export const deleteWord = (username: string | null | undefined) => (username?.trim() ? username.trim() : "delete");
export const deleteConfirmed = (typed: string, username: string | null | undefined) =>
  typed.trim().toLowerCase() === deleteWord(username).toLowerCase();

/** Only links inside this site, or https links, are made clickable in notifications. */
export function safeLink(link: string | null | undefined): string | null {
  const l = link?.trim();
  if (!l) return null;
  if (l.startsWith("/") && !l.startsWith("//") && !l.startsWith("/\\")) return l;
  try { return new URL(l).protocol === "https:" ? l : null; } catch { return null; }
}
