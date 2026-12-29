/** The empty state's drawing: a team table with its chairs still empty and a blank card on top. Still; decorative. */
export function EmptyTable({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 240 200" aria-hidden="true" focusable="false">
      <path className="hk-e-chair" d="M38 92h34v40H38zM168 92h34v40h-34zM103 46h34v32h-34z" />
      <ellipse className="hk-e-table" cx="120" cy="120" rx="76" ry="34" />
      <rect className="hk-e-card" x="98" y="106" width="44" height="26" rx="5" />
      <path className="hk-e-legs" d="M78 150v34M162 150v34" />
    </svg>
  );
}
