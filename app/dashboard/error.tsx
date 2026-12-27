"use client";
/* Error boundary for the dashboard pages: a calm message and a way to try again. Details stay in the console. */
import { useEffect } from "react";
import "../styles/member.css";

export default function DashboardError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => { console.error(error); }, [error]);

  return (
    <div className="md">
      <div className="wrap md-wrap">
        <section className="md-card md-error" aria-labelledby="md-error-h">
          <h1 id="md-error-h" className="md-card-h">We couldn&apos;t open your dashboard</h1>
          <p className="md-text">Something went wrong on our side. Your points and details are safe. Please try again in a moment.</p>
          <button type="button" className="btn btn-hero" onClick={() => retry()}>Try again</button>
        </section>
      </div>
    </div>
  );
}
