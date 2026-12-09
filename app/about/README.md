# About page (`/about`)

Layout follows Devanshu's reference "AWS User Group India AI/ML Community" (9 Dec 2026): dark charcoal page with cream rounded panels and orange accents.

1. Header: text on the left; the landmark banner (`components/AboutSkyline.tsx`) starts where the intro text ends and bleeds to the right edge. Landmarks were traced from Unsplash photos (`scripts/skyline/build.mjs`, data in `components/skyline-data.ts`) and sit in one row with nothing drawn over anything else: Bandra–Worli Sea Link and Howrah Bridge over water (with reflections), Lotus Temple, Qutub Minar, Red Fort, Taj Mahal, Charminar, India Gate, Golden Temple over its pool, Mysore Palace, Amber Fort on its hill, a gopuram, palms and trees. Taj, India Gate and Lotus Temple have shaded 3D faces and ground shadows. Animation: lines draw left to right, fills fade in, the sun rises; then it stays still. On phones it sits under the text, cropped to the middle.
2. Cream panel: Mission and Vision as large statements, then the 5 goals as a bento grid (first goal featured on dark), no numbers (approved copy, 9 Dec 2026).
3. "How we are different from other AWS User Groups": comparison table; stacks into cards under 768px.
4. Nationwide presence: India map (`components/IndiaMap.tsx`, real outer boundary from Natural Earth's India point-of-view file, generated into `components/india-outline.ts` by `scripts/india-outline.mjs`) with glowing city dots, four presence rows. No state borders (Devanshu, 9 Dec 2026).
5. Cream panel: leadership. Only real organisers from `lib/site.ts`. One-line bios in `BIO` are placeholders for Devanshu to edit.

"Our focus" moved to the home page (`components/FocusAreas.tsx`, 9 Dec 2026).

Rules: no AWS logo, no KPIs, no repeated Join CTAs, no photo credits on the page (credits live in `public/images/CREDITS.md`), no rotating animation, reduced motion shows everything static.

