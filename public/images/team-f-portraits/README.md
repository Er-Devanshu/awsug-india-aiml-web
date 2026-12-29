# team-f-portraits

Higher-quality replacements for the six About-page team portraits (`lib/site.ts` `leaders[].photo`, drawn by `components/about/team-f/`). Rebuilt on 29 Dec 2026 from the original photos, not from the earlier cut-outs. The earlier files in `public/images/` are unchanged.

## Framing (same for all six)

All files are 4:3 with a transparent background. Measured in a 1200 × 900 frame (scale by width / 1200 for the larger files):

- eye centre at **x 600, y 340**
- head **480**, where head = (crown-to-chin + 2 × eye-to-chin) / 2, the same measure as the `FACE` head values in `TeamShowcase.tsx`

So every file uses the same `FACE` entry: `{ x: 600, y: 340, head: 480 }`, with `width={1200} height={900}` as now.

## Files

| File | Original (in Claude uploads, sent by Devanshu) | Original size | Head in original | Output | Sharp at 2× up to (CSS width of the image) |
|---|---|---|---|---|---|
| `devanshu.webp` | `IMG_3395.jpeg`, 13 Dec 2026 | 4480 × 6720 | 1851 px | 3600 × 2700 (capped at 3× the frame; the photo would allow about 4600) | 1800 px |
| `harsh.webp` | `WhatsApp Image 2026-12-14 at 12.08.23 AM.jpeg` | 3120 × 4160 | 302 px | 1200 × 900 (1.6× upscale) | 378 px |
| `shyamal.webp` | `WhatsApp Image 2026-12-13 at 17.34.43.jpeg` | 1066 × 1600 | 388 px | 1200 × 900 (1.2× upscale) | 485 px |
| `hitesh.webp` | `WhatsApp Image 2026-12-13 at 20.31.53.jpeg` | 1221 × 1319 | 305 px | 1200 × 900 (1.6× upscale) | 381 px |
| `nidhi.webp` | `WhatsApp Image 2026-12-28 at 16.05.39.jpeg` | 960 × 1280 | 227 px | 1200 × 900 (2.1× upscale) | **284 px (the limit of the set)** |
| `maitry.webp` | `WhatsApp Image 2026-12-28 at 16.09.58.jpeg` | 900 × 1600 | 558 px | 1400 × 1050 | 698 px |

"Sharp at 2×" = the widest the whole image element can be drawn (CSS px) before the head needs more pixels than the original has on a 2× screen. On the team-f cards (head 46% of a card of at most 250 px) every file is within its limit.

## Processing (local tools only, no AI enhancement, no retouching)

1. **Mask.** macOS Vision foreground mask at the original's full resolution (`VNGenerateForegroundInstanceMaskRequest`), and Vision face landmarks for eyes, chin and crown. For Harsh, Shyamal, Hitesh and Maitry the earlier cut-out's alpha was a tighter fit: it was registered to the original (eye-distance scale, then a correlation search, r ≥ 0.987) and mapped back onto the original's pixels. Hitesh's mask is gated by Vision person segmentation; a sliver of the chair at the bottom-left edge remains, outside the card.
2. **Edges.** Colour guided filter on the edge band only (soft hair edges that follow the photo), held within half a filter radius of the mask so it cannot grow into the background; small choke (and 1–2 px erosion for Harsh, Shyamal, Hitesh, Maitry). Devanshu's studio backdrop is plain, so his edge alpha is solved against the known backdrop colour. Where the person is cut by the photo's side edge (Maitry), the alpha fades over 2.5% of the width instead of a hard line.
3. **Fringe.** Foreground colour re-estimated in the soft edge (background colour removed), so there is no white, green or sky halo on violet or cream.
4. **Tone.** Same treatment for all: a white-balance nudge of 30% toward the group's median skin colour, capped at ΔE 2.5; gentle contrast (8%) pivoted on each person's own skin brightness; chroma-only noise reduction on the WhatsApp photos (luma untouched, so skin texture stays). Mean skin brightness (L*, cheeks) before → after: Devanshu 60.8 → 60.9, Harsh 42.9 → 42.1, Shyamal 73.0 → 72.9, Hitesh 59.1 → 59.2, Nidhi 47.5 → 48.5, Maitry 64.3 → 64.5 (all within ±2.1%).
5. **Size.** Lanczos3 resize to the output, then edge-only sharpening at the final size (flat areas not sharpened). WebP quality 92, alpha quality 100.

Faces, skin colour and bodies are not altered. Scripts and old/new comparison sheets: `/private/tmp/claude-501/s/471200648223/scratchpad/portraits-hq/` (temporary).
