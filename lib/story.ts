/**
 * Home, "What our events feel like": an in-person community evening told in chapters, drawn in
 * components/likes/. The nine things members can pick when they rate our events on Meetup (names as Meetup writes
 * them, 25 Dec 2026) each belong to the chapter where they happen. They are fixed: Meetup shows the picks only to
 * signed-in users, and the section gives all nine equal weight, so no counts are read or shown.
 *
 * Positions are in the drawing's own units (SCENE_W × SCENE_H). `crop` is the part of the room a phone shows for the
 * chapter (x, y, width, height, always 4:5). `act` is the one thing a visitor can do in the chapter, `at` where its
 * button sits.
 */
export const SCENE_W = 1280, SCENE_H = 660;

export type ChapterId = "arrive" | "checkin" | "session" | "questions" | "networking" | "food" | "photo" | "goodbye";
export type Quality = { name: string; at: readonly [number, number] };
export type Chapter = {
  id: ChapterId;
  name: string;
  line: string;
  act: { label: string; done: string; at: readonly [number, number] };
  likes: readonly Quality[];
  crop: readonly [number, number, number, number];
};

export const CHAPTERS: readonly Chapter[] = [
  { id: "arrive", name: "Arrive", line: "The door opens and a host is there to say hello.",
    act: { label: "Open the door", done: "Door opened", at: [128, 160] },
    likes: [{ name: "Welcoming host", at: [300, 250] }], crop: [10, 60, 400, 500] },
  { id: "checkin", name: "Check in", line: "A quick badge scan, and an organiser points the way to a seat.",
    act: { label: "Scan the badge", done: "Badge scanned", at: [470, 330] },
    likes: [{ name: "I felt safe", at: [300, 262] }], crop: [170, 100, 400, 500] },
  { id: "session", name: "Session", line: "Right on time, the plan goes up and the talk begins.",
    act: { label: "Next slide", done: "Slide changed", at: [760, 316] },
    likes: [{ name: "Punctual start", at: [362, 92] }, { name: "Was as described", at: [430, 336] }, { name: "Engaging", at: [400, 238] }],
    crop: [300, 0, 528, 660] },
  { id: "questions", name: "Questions", line: "Hands go up and the whole room joins in.",
    act: { label: "Raise a hand", done: "Hand raised", at: [790, 396] },
    likes: [{ name: "Made an impact", at: [1010, 296] }, { name: "Inclusive attendees", at: [370, 566] }],
    crop: [450, 0, 528, 660] },
  { id: "networking", name: "Networking", line: "The talk ends, the chairs go, and strangers start talking.",
    act: { label: "Say hello", done: "Said hello", at: [566, 636] },
    likes: [{ name: "Met new people", at: [566, 366] }], crop: [400, 140, 416, 520] },
  { id: "food", name: "Food and drinks", line: "Chai, coffee, samosas and more conversation.",
    act: { label: "Pour a chai", done: "Chai poured", at: [1010, 300] },
    likes: [{ name: "Good setting", at: [1112, 136] }], crop: [800, 120, 432, 540] },
  { id: "photo", name: "Group photo", line: "Everyone squeezes in for the group photo.",
    act: { label: "Take the photo", done: "Photo taken", at: [700, 640] },
    likes: [], crop: [470, 0, 528, 660] },
  { id: "goodbye", name: "Goodbye", line: "On the way out, a small thank-you from the table by the door.",
    act: { label: "Hand over a gift", done: "Gift handed over", at: [250, 240] },
    likes: [], crop: [60, 140, 400, 500] },
];

/** All nine names, in story order, each with the chapter it belongs to. */
export const QUALITIES = CHAPTERS.flatMap((c, i) => c.likes.map((q) => ({ name: q.name, chapter: i })));
