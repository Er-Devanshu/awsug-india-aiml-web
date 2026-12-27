/**
 * Public-page helpers over the site's own event data (the same lists /events shows: lib/meetup.ts upcoming feed and
 * lib/meetup-page.ts past events).
 *
 * sessionLinks(): for each focus area on the home services map, up to two real sessions whose title clearly names
 * that area's topic. Strict keyword rules, defined here; no guessing. Cancelled sessions never count. Upcoming
 * sessions come first (soonest first), then held ones (newest first). An area with no match gets an empty list,
 * and the map then shows nothing for it.
 *
 * sessionCount(): the "10 sessions, 1 cancelled" line, from real counts only.
 */

export type SessionLike = { title: string; url: string; startsAt: string; cancelled?: boolean };
export type SessionLink = { title: string; url: string; upcoming: boolean };

/** Area ids as in components/services-map/nodes.ts. Matched against the session title only. */
export const AREA_KEYWORDS: Record<string, RegExp> = {
  data: /\b(amazon s3|s3|aws glue|amazon athena|athena|redshift|kinesis|data analytics|analytics|data lakes?|data pipelines?|data engineering|etl)\b/i,
  ml: /\b(machine learning|sagemaker|ml models?|model training|training models?)\b/i,
  gen: /\b(generative ai|gen ?ai|amazon bedrock|bedrock|llms?|large language models?|foundation models?|rag|amazon q|amazon nova)\b/i,
  agents: /\b(agents?|agentic|ai agents?|step functions|automation)\b/i,
  guard: /\b(responsible ai|guardrails?|sagemaker clarify|fairness|bias|explainab(le|ility)|ai safety|ethical ai)\b/i,
  ops: /\b(ml ?ops|llm ?ops|sagemaker pipelines|model monitor(ing)?|cloudwatch|model deployment|deploying models?)\b/i,
};

export const MAX_LINKS = 2;

export function sessionLinks(upcoming: SessionLike[], past: SessionLike[], max = MAX_LINKS): Record<string, SessionLink[]> {
  const soon = upcoming.filter((e) => !e.cancelled).sort((a, b) => a.startsAt.localeCompare(b.startsAt)).map((e) => ({ ...e, upcoming: true }));
  const held = past.filter((e) => !e.cancelled).sort((a, b) => b.startsAt.localeCompare(a.startsAt)).map((e) => ({ ...e, upcoming: false }));
  const all = [...soon, ...held];
  return Object.fromEntries(Object.entries(AREA_KEYWORDS).map(([area, re]) => {
    const seen = new Set<string>();
    const links: SessionLink[] = [];
    for (const e of all) {
      if (links.length >= max) break;
      if (!re.test(e.title) || seen.has(e.url)) continue;
      seen.add(e.url);
      links.push({ title: e.title, url: e.url, upcoming: e.upcoming });
    }
    return [area, links];
  }));
}

/** "10 sessions, 1 cancelled" (or "10 sessions" with none cancelled; "1 session" for one). Counts every listed session. */
export function sessionCount(sessions: { cancelled?: boolean }[]): string {
  const n = sessions.length;
  const off = sessions.filter((e) => e.cancelled).length;
  return `${n} ${n === 1 ? "session" : "sessions"}${off ? `, ${off} cancelled` : ""}`;
}
