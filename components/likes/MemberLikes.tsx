import { existsSync } from "node:fs";
import { join } from "node:path";
import { Reveal } from "../Reveal";
import { SectionHead } from "../HomeSections";
import { StoryLoader } from "./StoryLoader";

/**
 * Home, "What our events feel like": an in-person evening played in seven chapters, from the door to the group photo.
 * Each of the nine things members pick when they rate our events on Meetup turns up in the chapter where it happens,
 * all with equal weight and no counts. Story data: lib/story.ts. Drawing: StoryArt.tsx. Board: EventStory.tsx,
 * loaded when near by StoryLoader.tsx. Styles: app/styles/likes.css.
 *
 * The stage screen shows our logo and the AWS logo (public/images/brand/aws-logo-for-light.svg; use approved, see
 * assets/brand/aws-official/README.md). If that file is taken away, the screen shows our logo alone.
 */
const AWS_LOGO = "/images/brand/aws-logo-for-light.svg";
export function MemberLikes() {
  return (
    <section aria-labelledby="lk-title" className="home-sec lk-sec">
      <div className="wrap">
        <SectionHead id="lk-title" title="What our events feel like" icon="heart" />
        <p className="lk-lede">Here&rsquo;s what members tell us after coming along.</p>
        <Reveal>
          <StoryLoader aws={existsSync(join(process.cwd(), "public", AWS_LOGO)) ? AWS_LOGO : null} />
        </Reveal>
      </div>
    </section>
  );
}
