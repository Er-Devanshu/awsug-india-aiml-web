/* Who may do what: the same rules the database applies (lib/team.ts ACCESS). Rows are actions, columns are roles. */
import { ACCESS, ACCESS_ROLES } from "@/lib/team";
import { ROLE_LABEL, type Role } from "@/lib/leaders";

export function AccessTable({ viewerRole }: { viewerRole?: Role }) {
  return (
    <section className="mx-card is-wide" aria-labelledby="tm-access-h">
      <div className="mx-card-head"><h2 id="tm-access-h">Who can do what</h2></div>
      <p className="mx-text">The website and the database both check these rules. Every team role needs the authenticator app, and team accounts stay out of the ranking.</p>
      <div className="tm-table-wrap" role="region" aria-labelledby="tm-access-h" tabIndex={0}>
        <table className="tm-access">
          <thead>
            <tr>
              <th scope="col">What</th>
              {ACCESS_ROLES.map((r) => <th key={r} scope="col" className={r === viewerRole ? "is-you" : undefined}>{ROLE_LABEL[r]}{r === viewerRole && <span className="tm-you">You</span>}</th>)}
            </tr>
          </thead>
          <tbody>
            {ACCESS.map((a) => (
              <tr key={a.what}>
                <th scope="row">{a.what}</th>
                {ACCESS_ROLES.map((r) => {
                  const yes = (a.who as Role[]).includes(r);
                  return (
                    <td key={r} className={r === viewerRole ? "is-you" : undefined}>
                      {yes ? <span className="tm-yes"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3 3 7-7" /></svg><span className="sr-only">Yes</span></span>
                        : <span className="tm-no"><span aria-hidden="true">–</span><span className="sr-only">No</span></span>}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
