"use client";
import { icsFileName, icsFor, type CalendarEvent } from "@/lib/calendar";
import { Icon } from "@/components/Icon";

/**
 * Second button on an upcoming event: downloads it as an .ics file, made in the browser (lib/calendar.ts).
 * `size` lg sits beside the large RSVP button on the Next up feature; sm is the quiet one on event cards.
 */
export function AddToCalendar({ e, size = "sm" }: { e: CalendarEvent; size?: "sm" | "lg" }) {
  const download = () => {
    const href = URL.createObjectURL(new Blob([icsFor(e)], { type: "text/calendar;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = href;
    a.download = icsFileName(e.title);
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(href), 10_000); // some browsers still read it after the click
  };
  return (
    <button type="button" className={`evv-cal evv-cal--${size}`} aria-label={`Add to calendar: ${e.title}`} onClick={download}>
      <Icon name="calendar" className="size-[1.125em]" />Add to calendar
    </button>
  );
}
