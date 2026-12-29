/* Which object pictures exist under public/images/results/ (made separately as transparent WebP at 3× display
   size: {name}.webp, plus {name}-dark.webp where the dark theme needs its own). Read on the server per request, so a
   picture that lands later replaces its placeholder without a code change. Server only (node:fs). */
import { existsSync } from "node:fs";
import { join } from "node:path";

export type ArtMap = Record<string, { l: boolean; d: boolean }>;

export const ART_NAMES = [
  "hero-scene", "trophy", "gift", "crown", "flame", "calendar", "summit", "laurel-l", "laurel-r", "star",
  "medal-1", "medal-2", "medal-3", "icon-streaks", "icon-winners", "icon-swag", "icon-levels",
  "item-stickers", "item-mug", "item-notebook", "item-tshirt", "item-hoodie",
] as const;

export function artMap(names: readonly string[] = ART_NAMES): ArtMap {
  const dir = join(process.cwd(), "public", "images", "results");
  const out: ArtMap = {};
  for (const n of names) out[n] = { l: existsSync(join(dir, `${n}.webp`)), d: existsSync(join(dir, `${n}-dark.webp`)) };
  return out;
}
