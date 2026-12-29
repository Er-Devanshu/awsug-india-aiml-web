/* Where to send someone after sign-in. Only paths on this site are followed; anything else goes to the dashboard. */
const ALLOWED = ["/dashboard", "/welcome", "/leaders", "/admin", "/super"];

export function safeNext(next: string | null | undefined, fallback = "/dashboard"): string {
  if (!next || next.length > 200) return fallback;
  let path: string;
  try { path = decodeURIComponent(next); } catch { return fallback; }
  // Must be a plain path: no scheme, no protocol-relative "//", no backslashes or control characters.
  if (!path.startsWith("/") || path.startsWith("//") || /[\\\u0000-\u001f]/.test(path) || /^\/[^/]*:/.test(path)) return fallback;
  const pathname = path.split(/[?#]/)[0];
  if (pathname.split("/").includes("..")) return fallback;
  return ALLOWED.some((p) => pathname === p || pathname.startsWith(p + "/")) ? path : fallback;
}
