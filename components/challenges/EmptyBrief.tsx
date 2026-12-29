/** The empty state's drawing: a blank brief pinned to a board, waiting for its first lines. Still; decorative. */
export function EmptyBrief({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 240 200" aria-hidden="true" focusable="false">
      <rect className="chl-e-board" x="14" y="22" width="212" height="164" rx="18" />
      <path className="chl-e-sheet" d="M70 40h84l26 26v104H70z" />
      <path className="chl-e-fold" d="M154 40v26h26" />
      <path className="chl-e-dash" d="M88 92h70M88 112h56M88 132h66M88 152h40" />
      <circle className="chl-e-pin" cx="112" cy="40" r="9" />
    </svg>
  );
}
