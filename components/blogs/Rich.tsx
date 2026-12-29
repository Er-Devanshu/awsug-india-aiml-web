/** Post text with `inline code` between backticks. Everything else is plain text (React escapes it). */
export function Rich({ text }: { text: string }) {
  const parts = text.split("`");
  return <>{parts.map((p, i) => (i % 2 ? <code key={i} className="bl-ic">{p}</code> : p))}</>;
}
