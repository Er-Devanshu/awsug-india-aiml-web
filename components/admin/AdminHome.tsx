/* The admin area (/admin), Members tab: a read-only member list and what will come here next. Plain props only.
   `nav` is the admin area's tab bar (AdminTabs), shown under the title. */
import { MembersTable } from "@/components/leaders/MembersTable";
import type { MemberList, MemberQuery } from "@/lib/leaders";

const NEXT = [
  { title: "Quizzes", text: "Admins will write quizzes here and publish them for members when they are ready." },
  { title: "Challenges", text: "Admins will set up challenges here and publish them for members." },
];

export function AdminHome({ total, list, query, nav }: { total: number | null; list: MemberList; query: MemberQuery; nav?: React.ReactNode }) {
  return (
    <section className="ld">
      <div className="wrap">
        <h1 className="page-title">Admin area</h1>
        <p className="page-lede">
          {total === null ? "See who has joined the community." : `${total.toLocaleString("en-IN")} ${total === 1 ? "person has" : "people have"} joined the community so far.`}
        </p>
        {nav}
        <div className="ld-grid">
          <MembersTable list={list} query={query} basePath="/admin" readOnly />
          <section aria-labelledby="ad-next-h">
            <h2 id="ad-next-h" className="ad-next-title">What comes next here</h2>
            <ul className="ad-next">
              {NEXT.map((c) => (
                <li key={c.title} className="ld-card"><h3>{c.title}</h3><p>{c.text}</p></li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </section>
  );
}
