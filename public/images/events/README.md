# Event cover images

16:9 images for event cards on /events, e.g. 1280×720 JPG or WebP. Reference them as `/images/events/<file>`:
- for a past event, set `image` on it in `lib/past-events.ts`;
- for an upcoming event, add its Meetup event ID to `IMAGE_OVERRIDES` in `lib/event-images.ts`.

Without one, the card uses the event's preview image from its Meetup page, or a branded cover.
