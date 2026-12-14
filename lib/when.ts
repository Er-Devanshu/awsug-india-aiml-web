/** Date pieces for an event, always in IST, the same on the server and in the browser. */
export function when(iso: string) {
  const d = new Date(iso);
  const f = (o: Intl.DateTimeFormatOptions) => d.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", ...o });
  return {
    day: f({ day: "2-digit" }),
    dnum: f({ day: "numeric" }),
    mon: f({ month: "short" }),
    MON: f({ month: "short" }).toUpperCase(),
    year: f({ year: "numeric" }),
    wd: f({ weekday: "short" }),
    time: f({ hour: "numeric", minute: "2-digit", hour12: true }).toUpperCase(),
  };
}

/** Has the event ended? Without an end time, it counts as two hours long. */
export const hasEnded = (e: { startsAt: string; endsAt?: string }, now: number) =>
  (e.endsAt ? Date.parse(e.endsAt) : Date.parse(e.startsAt) + 2 * 3_600_000) <= now;
