/* The row of headline numbers. Each tile links to the section that explains it; numbers count up once (CountUp).
   Under-18s get no streak or place tiles. Server component, plain props. */
import type { ReactNode } from "react";
import { CountUp } from "@/components/CountUp";
import { fmt, placeText, pts, type Dashboard } from "@/lib/dashboard";

type Tile = { key: string; href: string; value: ReactNode; label: string; sub: string; word?: boolean };

const num = (n: number) => <CountUp to={n} text={fmt(n)} />;
const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

export function KpiRow({ data, under18 }: { data: Dashboard; under18: boolean }) {
  const { overall, challenge, streak, learning, ranking_status: status, ranking_overall: rank } = data;
  const tiles: Tile[] = [
    { key: "overall", href: "#md-performance", value: num(overall.points), label: "Overall points", sub: `Level ${overall.level}` },
    { key: "recent", href: "#md-performance", value: num(data.points_last_30_days), label: "Points in the last 30 days", sub: data.points_last_30_days ? "Quizzes, challenges and blogs" : "Nothing in the last 30 days yet" },
  ];

  if (!under18 && streak) {
    tiles.push({
      key: "streak", href: "#md-streak", value: num(streak.current), label: "Streak",
      sub: streak.current ? `${plural(streak.current, "period", "periods")} in a row · best ${fmt(streak.best)}` : "Take part this period to start one",
    });
  }

  if (!under18) {
    const place = placeText(rank);
    if (status === "ranked" && place && rank.my_place) {
      tiles.push({ key: "place", href: "#md-rankings", value: num(rank.my_place), label: "Overall place", sub: `of ${fmt(rank.ranked_members)} ranked members` });
    } else {
      const word = status === "hidden" ? ["Hidden", "You chose not to appear"]
        : status === "team" ? ["Not ranked", "Team members write the quizzes"]
        : ["Not ranked yet", "Earn your first points to join"];
      tiles.push({ key: "place", href: "#md-rankings", value: word[0], label: "Overall place", sub: word[1], word: true });
    }
  }

  tiles.push({ key: "challenge", href: under18 ? "#md-performance" : "#md-rankings", value: num(challenge.level), label: "Challenge level", sub: pts(challenge.points) });
  tiles.push({
    key: "learning", href: "#md-learning",
    value: <>{num(learning.done)}<span className="md-kpi-of"> of {fmt(learning.published)}</span></>,
    label: "Learnings finished",
    sub: learning.published === 0 ? "Picks from our admins are on the way" : learning.started ? `${fmt(learning.started)} in progress` : "Pick one to start",
  });

  return (
    <ul className="md-kpis" style={{ ["--n" as string]: tiles.length }} aria-label="Your numbers at a glance">
      {tiles.map((t) => (
        <li key={t.key}>
          <a className="md-kpi" href={t.href}>
            <span className={t.word ? "md-kpi-value md-kpi-word" : "md-kpi-value"}>{t.value}</span>
            <span className="md-kpi-label">{t.label}</span>
            <span className="md-kpi-sub">{t.sub}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
