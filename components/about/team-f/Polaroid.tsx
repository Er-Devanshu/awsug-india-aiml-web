import Image from "next/image";

/**
 * The polaroid beside the heading. One setting switches it on: a stock photo for now (owner, 29 Dec 2026), toned to the theme
 * with CSS. It shows strangers, not our members, so the caption is "Better together" (never "Community IRL") and the alt text
 * never says the event is ours. The file must be used nowhere else on the site (one image, one place) and be listed in
 * public/images/CREDITS.md. Set it to null to hide the polaroid: while it is null the header shows the tagline strip beside the heading instead.
 */
export type PolaroidPhoto = { src: string; alt: string; caption: string; width: number; height: number };
export const POLAROID: PolaroidPhoto | null = {
  src: "/images/team-showcase/meetup-stock.webp", // Pexels, Rashed Hossain (public/images/CREDITS.md). Not one of our events.
  alt: "A group of people gathered round a laptop at a tech meetup",
  caption: "Better together",
  width: 1600,
  height: 1205,
};

export function Polaroid({ photo }: { photo: PolaroidPhoto }) {
  return (
    <div className="tf-polaroid-wrap">
      <svg className="tf-arrow" viewBox="0 0 120 70" aria-hidden="true" focusable="false">
        <path d="M6 60 C 40 70, 82 54, 108 16" />
        <path d="M94 18 110 12 108 30" />
      </svg>
      <div className="tf-polaroid">
        <figure className="tf-float">
          <span className="tf-tape" aria-hidden="true" />
          <span className="tf-polaroid-frame">
            <Image className="tf-polaroid-img" src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} sizes="(max-width: 1023px) 88vw, 440px" />
          </span>
          <figcaption className="tf-caption">
            {photo.caption}
            <svg viewBox="0 0 24 22" aria-hidden="true" focusable="false"><path d="M12 20s-8-5-9.5-10A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 9.5 4C20 15 12 20 12 20Z" /></svg>
          </figcaption>
        </figure>
      </div>
    </div>
  );
}
