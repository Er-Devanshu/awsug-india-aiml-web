/* Calm placeholder while the dashboard loads: the same shapes as the page, softly shaded. Nothing rotates. */
import "../styles/member.css";

export default function DashboardLoading() {
  return (
    <div className="md md-skel" aria-busy="true">
      <div className="wrap md-wrap">
        <p className="md-sr" role="status">Loading your dashboard</p>
        <div className="md-greet" aria-hidden="true">
          <div className="md-greet-top">
            <div className="md-sk md-sk-hex" />
            <div className="md-greet-text">
              <div className="md-sk md-sk-title" />
              <div className="md-sk md-sk-line" />
            </div>
          </div>
          <div className="md-sk md-sk-bar" />
        </div>
        <ul className="md-kpis" style={{ ["--n" as string]: 6 }} aria-hidden="true">
          {Array.from({ length: 6 }, (_, i) => <li key={i}><div className="md-kpi md-sk-tile"><div className="md-sk md-sk-num" /><div className="md-sk md-sk-line" /></div></li>)}
        </ul>
        <div className="md-stack" aria-hidden="true">
          <div className="md-card md-sk-card md-sk-tall" />
          <div className="md-two">
            <div className="md-card md-sk-card" />
            <div className="md-card md-sk-card" />
          </div>
          <div className="md-card md-sk-card" />
        </div>
      </div>
    </div>
  );
}
