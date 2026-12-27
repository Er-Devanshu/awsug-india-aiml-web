/* The second step (authenticator app). Admins and leaders see other members only with a code entered in the last 12 hours,
   which the database also enforces. */
export const TWELVE_HOURS = 12 * 60 * 60;

/** amr entries carry a method and a timestamp; a TOTP entry under 12 hours old counts as a fresh second step. */
export function hasFreshTotp(claims: { aal?: string; amr?: unknown }, nowSec = Math.floor(Date.now() / 1000)): boolean {
  if (claims.aal !== "aal2" || !Array.isArray(claims.amr)) return false;
  return claims.amr.some((a) => {
    const e = a as { method?: string; timestamp?: number };
    return e?.method === "totp" && typeof e.timestamp === "number" && nowSec - e.timestamp < TWELVE_HOURS;
  });
}

