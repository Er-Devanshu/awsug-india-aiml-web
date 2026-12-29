/* "Write for us": how a member's post gets onto /blogs. No form here; members will write from their member area.
   Shown on the index under the posts, and on its own when there are no posts yet. */
const STEPS = [
  { title: "Write it", text: "Any signed-in member can write a post. You will write and send it from your member area once writing opens there." },
  { title: "We read it", text: "Someone from the team reads every post before it goes live, and may suggest changes." },
  { title: "It goes live", text: "Your post appears on this page with your username on it." },
];

export function WriteForUs({ first = false }: { first?: boolean }) {
  return (
    <section className={first ? "bl-write is-first" : "bl-write"} aria-labelledby="bl-write-title">
      <div className="wrap bl-write-in">
        <div className="bl-write-head">
          <h2 id="bl-write-title" className="bl-h2">Write for us</h2>
          <p className="bl-write-lede">
            Built something with AI or machine learning on AWS? Write it up for the next person who tries. The best posts are
            specific: what you set out to do, the code that mattered, and what you would change next time.
          </p>
          <NotebookArt />
        </div>
        <ol className="bl-steps">
          {STEPS.map((s, i) => (
            <li key={s.title} className="bl-step">
              <span className="bl-step-n" aria-hidden="true">{i + 1}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** An open notebook with a few lines of code and a pencil resting on it. Drawn once, here only. */
function NotebookArt() {
  return (
    <svg className="bl-draw" viewBox="0 0 240 150" aria-hidden="true" focusable="false">
      <path className="bl-draw-page" d="M120 28c-22-10-56-12-92-6v104c36-6 70-4 92 6z" />
      <path className="bl-draw-page" d="M120 28c22-10 56-12 92-6v104c-36-6-70-4-92 6z" />
      <path className="bl-draw-line" d="M120 28v104" />
      <g className="bl-draw-ink">
        <path d="M44 46h18M44 60l8 6-8 6M58 74h22M44 88h40M52 102h26" />
        <path d="M138 46h46M138 60h56M138 74h38M138 88h50M138 102h30" />
      </g>
      <g className="bl-draw-pencil">
        <path d="M150 132l66-58 10 10-66 58-14 4z" />
        <path d="M208 81l10 10" />
      </g>
    </svg>
  );
}
