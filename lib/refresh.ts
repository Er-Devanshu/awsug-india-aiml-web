/**
 * How often the site re-reads Meetup: the one place to change these timings.
 *
 * Next.js keeps each Meetup response in its data cache for the time below (ISR). When it is older, the next
 * visitor still gets the cached page at once and the refresh runs in the background; the visitor after that
 * sees the new data. Home and /events set `revalidate = 600` to match `events` (route config must be a
 * literal number; lib/refresh.test.ts checks the two stay equal).
 *
 * Every read goes through `readMeetup`: a 6 s timeout, one request at a time per URL, and a pause after
 * Meetup says "too many requests" (429) or fails (5xx). During a pause, or when a read fails, callers use
 * the last good data they kept, then the hand-kept values. Nothing here throws.
 */

export const REFRESH = {
  /** Upcoming events (iCal feed) and the Past events page: 10 minutes. */
  events: 600,
  /** The group page (members, rating) and each event's own page (banner, "going" count): 1 hour. */
  details: 3600,
  /** After a 429 or 5xx, leave Meetup alone this long (or longer if it sends Retry-After): 15 minutes. */
  backoff: 900,
} as const;

const TIMEOUT_MS = 6000;
const USER_AGENT = "AWSUGIndiaAIML-website/1.0";

let pausedUntil = 0;
const inflight = new Map<string, Promise<string | undefined>>();

/** True while a 429 or 5xx from Meetup is still being respected. */
export function meetupPaused(now = Date.now()): boolean {
  return now < pausedUntil;
}

/** Start a pause after a 429 or 5xx. `retryAfter` is the header value (seconds or an HTTP date), if any. */
export function noteMeetupStatus(status: number, retryAfter?: string | null, now = Date.now()): void {
  if (status !== 429 && status < 500) return;
  let wait = REFRESH.backoff * 1000;
  if (retryAfter) {
    const secs = Number(retryAfter);
    const ms = Number.isFinite(secs) ? secs * 1000 : Date.parse(retryAfter) - now;
    if (Number.isFinite(ms) && ms > wait) wait = Math.min(ms, 6 * 3600 * 1000);
  }
  pausedUntil = Math.max(pausedUntil, now + wait);
}

/** For tests: forget any pause. */
export function resetMeetupPause(): void {
  pausedUntil = 0;
}

/**
 * The body of a public Meetup page or feed, cached by Next.js for `seconds`, or undefined if Meetup is paused,
 * slow, unreachable or answers with an error. Requests for the same URL that overlap share one fetch.
 */
export function readMeetup(url: string, seconds: number, accept: string): Promise<string | undefined> {
  if (meetupPaused()) return Promise.resolve(undefined);
  const running = inflight.get(url);
  if (running) return running;
  const p = (async () => {
    try {
      const res = await fetch(url, {
        next: { revalidate: seconds },
        signal: AbortSignal.timeout(TIMEOUT_MS),
        headers: { "user-agent": USER_AGENT, accept },
      } as RequestInit);
      if (!res.ok) {
        noteMeetupStatus(res.status, res.headers.get("retry-after"));
        console.warn(`[meetup] ${url} answered ${res.status}${meetupPaused() ? ": pausing reads" : ""}`);
        return undefined;
      }
      return await res.text();
    } catch (err) {
      console.warn(`[meetup] ${url} unreachable: ${(err as Error).message}`);
      return undefined;
    } finally {
      inflight.delete(url);
    }
  })();
  inflight.set(url, p);
  return p;
}
