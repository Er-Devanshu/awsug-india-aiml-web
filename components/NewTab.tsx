/** Read out by screen readers inside every link that opens a new tab, so the jump to a new tab is expected. Not shown on screen. */
export function NewTab() {
  return <span className="sr-only"> (opens in a new tab)</span>;
}
