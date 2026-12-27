/* Recent points: what earned them, how many, and when. Server component, plain props. */
import { Icon } from "@/components/Icon";
import { pts, shortDate, type Recent } from "@/lib/dashboard";

const SOURCE: Record<string, { label: string; icon: string }> = {
  quiz: { label: "Quiz", icon: "brain" },
  challenge: { label: "Challenge", icon: "flag" },
  blog: { label: "Blog post", icon: "book" },
};

export function ActivityList({ recent }: { recent: Recent[] }) {
  return (
    <section id="md-activity" className="md-card md-activity" aria-labelledby="md-activity-h">
      <h2 id="md-activity-h" className="md-card-h">Recent activity</h2>
      {recent.length === 0 ? (
        <p className="md-empty">Your quizzes, challenges and blog posts will show here, with the points each one earned.</p>
      ) : (
        <ul className="md-act-list">
          {recent.map((r, i) => {
            const s = SOURCE[r.source] ?? { label: "Points", icon: "star" };
            return (
              <li key={`${r.at}-${i}`} className="md-act">
                <span className={`md-act-ic md-act-${SOURCE[r.source] ? r.source : "other"}`}><Icon name={s.icon} className="md-act-svg" /></span>
                <span className="md-act-text">
                  <span className="md-act-title">{r.title || s.label}</span>
                  <span className="md-act-meta">{s.label}{r.at && shortDate(r.at) ? <> · <time dateTime={r.at}>{shortDate(r.at)}</time></> : null}</span>
                </span>
                <span className="md-act-pts">{pts(r.points)}</span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
