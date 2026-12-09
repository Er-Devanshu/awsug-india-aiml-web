import { formatKpi } from "@/lib/format";
import { site } from "@/lib/site";
import { CountUp } from "./CountUp";
import { Icon } from "./Icon";
import { Reveal } from "./Reveal";

const asOf = new Date(site.statsAsOf).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

/** Five stars, filled in proportion to the rating (4.6 → 92%). */
function Stars({ value }: { value: number }) {
  const row = (cls: string) => (
    <span className={cls} aria-hidden="true">
      {Array.from({ length: 5 }, (_, i) => <Icon key={i} name="star" className="kpi-star" />)}
    </span>
  );
  return (
    <span className="kpi-stars" role="img" aria-label={`${value} out of 5 stars`}>
      {row("kpi-stars-base")}
      <span className="kpi-stars-fill" style={{ width: `${(value / 5) * 100}%` }}>{row("")}</span>
    </span>
  );
}

/** Dark KPI band under the hero: real figures from Meetup (see lib/site.ts). */
export function StatsBar() {
  return (
    <Reveal className="kpi-band">
      <div className="wrap">
        <dl aria-label="Community at a glance" className="kpi">
          {site.stats.map((s) => {
            const decimals = "decimals" in s ? s.decimals : 0;
            const f = formatKpi(s.value, s.kind, decimals);
            return (
            <div key={s.label} className="kpi-tile">
              <dt className="kpi-label">
                <span className="kpi-ic"><Icon name={s.icon} className="size-[18px]" /></span>
                {s.label}
              </dt>
              <dd className="kpi-value">
                <CountUp to={f.value} text={f.text} decimals={decimals} />
                {"star" in s && <Stars value={s.value} />}
              </dd>
              <dd className="kpi-sub">{s.sub}</dd>
            </div>
            );
          })}
        </dl>
        <p className="kpi-source">Source: <a href={site.meetupUrl} target="_blank" rel="noopener">{site.statsSource}</a>, as of {asOf}</p>
      </div>
    </Reveal>
  );
}
