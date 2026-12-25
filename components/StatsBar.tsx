import { formatKpi } from "@/lib/format";
import { CountUp } from "./CountUp";
import { Icon } from "./Icon";
import { Reveal } from "./Reveal";
import { INDIA_DOTS, WORLD_COLS, WORLD_DOTS, WORLD_LAT0, WORLD_LON0, WORLD_ROWS, WORLD_STEP, WORLD_TWINKLE } from "./world-dots";
import { getCommunity, getPastEvents } from "@/lib/meetup-page";
import { fetchMeetupEvents } from "@/lib/meetup";
import { eventStats, fromMeetup, fromPast, splitEvents } from "@/lib/events";
import { goingFor } from "@/lib/event-images";


const css = (o: Record<string, string | number>) => o as React.CSSProperties;

/* Builders: a dotted world map (Natural Earth land, see scripts/world-dots.mjs) with India brighter and arcs from
   India to the other continents. Decorative: no data, members are worldwide. */
const wx = (lon: number) => +((lon - WORLD_LON0 - WORLD_STEP / 2) / WORLD_STEP).toFixed(2);
const wy = (lat: number) => +((WORLD_LAT0 - lat) / WORLD_STEP).toFixed(2);
const HOME: [number, number] = [wx(78), wy(22)];
const ARC_TO: [number, number][] = [[-98, 40], [-58, -12], [10, 50], [20, 2], [134, -25], [138, 36]];
const ARCS = ARC_TO.map(([lon, lat]) => {
  const x = wx(lon), y = wy(lat), [hx, hy] = HOME;
  const lift = Math.min(10, Math.hypot(x - hx, y - hy) * 0.35);
  return { d: `M${hx} ${hy} Q${(hx + x) / 2} ${Math.min(hy, y) - lift} ${x} ${y}`, x, y };
});
function WorldMap() {
  return (
    <svg viewBox={`-1 -1 ${WORLD_COLS + 1} ${WORLD_ROWS + 1}`} className="kb-world" aria-hidden="true">
      <path d={WORLD_DOTS} className="kb-world-land" />
      <path d={INDIA_DOTS} className="kb-world-india" />
      {WORLD_TWINKLE.map(([c, r], i) => <circle key={i} cx={c} cy={r} r=".42" className="kb-tw" style={css({ "--d": `${((i * 37) % 50) / 10}s` })} />)}
      {ARCS.map((a, i) => (
        <g key={i} className="kb-arc" style={css({ "--d": i })}>
          <path d={a.d} pathLength="100" className="kb-arc-line" />
          <path d={a.d} pathLength="100" className="kb-arc-run" />
          <circle cx={a.x} cy={a.y} r=".75" />
        </g>
      ))}
      <circle cx={HOME[0]} cy={HOME[1]} r="1.1" className="kb-home" />
    </svg>
  );
}

/* Community rating: five stars filling to the rating, one after another. */
function Stars({ value }: { value: number }) {
  return (
    <span className="kb-stars" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} className="kb-star" style={css({ "--f": `${Math.round(Math.min(1, Math.max(0, value - i)) * 100)}%`, "--d": i })}>
          <svg viewBox="0 0 24 24"><path d={STAR} /></svg>
          <span className="kb-star-fill"><svg viewBox="0 0 24 24"><path d={STAR} /></svg></span>
        </span>
      ))}
    </span>
  );
}
const STAR = "M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z";

/* Sessions: a ring split by share, held (solid) then coming up (pale, after a small gap), with the two counts beside it.
   Proportional, so it works at any count. Both arcs draw in once. */
const RING = "M24 4a20 20 0 1 1 0 40a20 20 0 1 1 0-40";
function SessionsRing({ held, upcoming }: { held: number; upcoming: number }) {
  const total = Math.max(1, held + upcoming);
  const gap = upcoming > 0 && held > 0 ? 2 : 0;
  const h = (held / total) * 100 - gap, u = (upcoming / total) * 100 - gap;
  return (
    <span className="kb-sr">
      <svg viewBox="0 0 48 48" className="kb-sr-ring">
        <path d={RING} pathLength={100} className="kb-sr-track" />
        {held > 0 && <path d={RING} pathLength={100} className="kb-sr-held" style={css({ "--len": h, "--at": gap / 2 })} />}
        {upcoming > 0 && <path d={RING} pathLength={100} className="kb-sr-up" style={css({ "--len": u, "--at": h + gap * 1.5 })} />}
      </svg>
      <span className="kb-sr-key">
        <span className="is-held"><i /><b><CountUp to={held} text={String(held)} /></b> held</span>
        {upcoming > 0 && <span className="is-up"><i /><b><CountUp to={upcoming} text={String(upcoming)} /></b> coming up</span>}
      </span>
    </span>
  );
}

/* Seats claimed: one bar per session in date order; upcoming ones lighter. Decorative, summarised in aria-label. */
function Bars({ series }: { series: { n: number; upcoming: boolean }[] }) {
  const peak = Math.max(1, ...series.map((s) => s.n));
  return (
    <span className="kb-bars" aria-hidden="true">
      {series.map((s, i) => <i key={i} className={s.upcoming ? "is-up" : undefined} style={css({ "--h": `${(s.n / peak) * 100}%`, "--d": i })} />)}
    </span>
  );
}

/**
 * KPI strip under the hero: four equal dark tiles, each with the figure on the left and a chart on the right
 * (below it on phones). Builders and rating come from the Meetup group page; sessions and RSVPs from the same Meetup
 * data as /events (feed + Past events page, refreshed every 10 minutes), with upcoming RSVPs read from each event page.
 * Everything falls back to the hand-entered values in lib/site.ts and lib/past-events.ts if Meetup can't be read.
 * Charts animate once on first view, then a soft shimmer idles over them; reduced motion shows the final state.
 */
export async function StatsBar() {
  const [raw, pastList, c] = await Promise.all([fetchMeetupEvents(), getPastEvents(), getCommunity()]);
  const past = pastList.map(fromPast);
  // RSVPs of every event in the feed, so one that has just ended keeps its count while it moves to Past
  const feed = await Promise.all((raw ?? []).map(fromMeetup).map(async (e) => ({ ...e, attendees: await goingFor(e) })));
  const going = splitEvents(feed, past).upcoming.map((e) => e.attendees);
  const stats = eventStats(feed, past, Date.now(), going);
  const members = formatKpi(c.members, "members");
  const rsvps = formatKpi(stats.rsvps, "rsvps");

  const Value = ({ f }: { f: ReturnType<typeof formatKpi> }) => (
    <dd className="kb-value">
      {/* full figure when the tile is wide enough, short form when tight (container query in app/styles/home.css) */}
      <span className="kb-full"><CountUp to={f.value} text={f.full} /></span>
      <span className="kb-short"><CountUp to={f.value} text={f.text} /></span>
    </dd>
  );
  const Head = ({ icon, label }: { icon: string; label: string }) => (
    <dt className="kb-head">
      <span className={`kb-ic kb-ic-${icon}`}><Icon name={icon} className="kb-ic-svg" /></span>
      <span className="kb-label">{label}</span>
    </dt>
  );

  return (
    <Reveal className="kpi-band" pauseOffscreen>
      <div className="wrap">
        <div role="group" aria-label="Community at a glance" className="kb">
          <dl className="kb-tile" style={css({ "--i": 0 })}>
              <Head icon="users" label="Builders" />
              <Value f={members} />
            <dd className="kb-viz kb-viz-world" aria-hidden="true"><WorldMap /></dd>
            <Icon name="users" className="kb-mark" />
          </dl>

          <dl className="kb-tile" style={css({ "--i": 1 })}>
              <Head icon="star" label="Community rating" />
              <dd className="kb-value"><CountUp to={c.rating} text={c.rating.toFixed(1)} decimals={1} /><span className="kb-of" aria-hidden="true">/ 5</span><span className="sr-only"> out of 5</span></dd>
            <dd className="kb-viz" aria-hidden="true"><Stars value={c.rating} /></dd>
            <Icon name="star" className="kb-mark" />
          </dl>

          <dl className="kb-tile" style={css({ "--i": 2 })}>
              <Head icon="calendar" label="Sessions" />
              <dd className="kb-value"><CountUp to={stats.total} text={String(stats.total)} /><span className="sr-only">{` sessions: ${stats.hosted} held, ${stats.upcoming} coming up`}</span></dd>
            <dd className="kb-viz" aria-hidden="true"><SessionsRing held={stats.hosted} upcoming={stats.upcoming} /></dd>
            <Icon name="calendar" className="kb-mark" />
          </dl>

          <dl className="kb-tile" style={css({ "--i": 3 })}>
              <Head icon="ticket" label="Seats claimed" />
              <Value f={rsvps} />
            <dd className="kb-viz" aria-hidden="true"><Bars series={stats.series} /></dd>
            <Icon name="ticket" className="kb-mark" />
          </dl>
        </div>
      </div>
    </Reveal>
  );
}
