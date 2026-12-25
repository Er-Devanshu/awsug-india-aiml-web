import type { DeckCard } from "@/lib/deck";
import { DeckRotate } from "./DeckRotate";

/**
 * The /events hero art: a stack of our own Meetup banners, dealt like a hand of cards (newest on top, each with a small
 * static tilt), that keeps changing through every session with a banner: upcoming first, then held ones (lib/deck.ts).
 * The same sessions are listed, with titles and links, in "All sessions" below. Motion, pausing and loading are in
 * DeckRotate; the styles in app/styles/events-deck.css (plus .evd in events-v2.css).
 */
export function HeroDeck({ cards }: { cards: DeckCard[] }) {
  return <DeckRotate cards={cards} sizes="(max-width: 1023px) min(66vw, 370px), (max-width: 1439px) 30vw, 460px" />;
}
