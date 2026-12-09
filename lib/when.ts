/** Date pieces for an event, always in IST, the same on the server and in the browser. */
export function when(iso: string) {
  const d = new Date(iso);
  const f = (o: Intl.DateTimeFormatOptions) => d.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", ...o });
  return {
    day: f({ day: "2-digit" }),
    dnum: f({ day: "numeric" }),
    mon: f({ month: "short" }),
    MON: f({ month: "short" }).toUpperCase(),
    month: f({ month: "long" }),
    year: f({ year: "numeric" }),
    wd: f({ weekday: "short" }),
    time: f({ hour: "numeric", minute: "2-digit", hour12: true }).toUpperCase(),
    monthKey: f({ year: "numeric", month: "2-digit" }),
  };
}
