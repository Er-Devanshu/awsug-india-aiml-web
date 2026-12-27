import Image from "next/image";
import Link from "next/link";
import { Caveat } from "next/font/google";
import { site } from "@/lib/site";
import { AnimatedLogo } from "./AnimatedLogo";
import { Icon } from "./Icon";
import { StatsBar } from "./StatsBar";
import heroPhoto from "@/public/images/hero-community-aws.jpg";
import { NewTab } from "@/components/NewTab";

const hand = Caveat({ subsets: ["latin"], weight: ["700"], display: "swap" });

export function Hero() {
  return (
    <>
      <section aria-labelledby="hero-title" className="hero-split">
        <div className="hero-split-media">
          <div className="hero-split-photo">
            <Image src={heroPhoto} alt="Smiling people in AWS User Group lanyards listening at a meetup" preload placeholder="blur" sizes="(min-width:1024px) 58vw, 100vw" className="size-full object-cover object-[0%_40%]" />
          </div>
          <div className={`hero-note ${hand.className}`} aria-hidden="true">
            <span className="hero-note-tape" aria-hidden="true" />
            <AnimatedLogo className="logo-loop logo-bold hero-note-logo" />
            <p className="m-0">
              <span>Builders</span>
              <span>Learners</span>
              <span>Innovators</span>
              <em>from India.</em>
            </p>
          </div>
        </div>
        <svg className="hero-split-edge" viewBox="0 0 20 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          <path d="M16.6 0 C 13.5 16, 11 30, 9.6 42 C 8.2 54, 7 64, 5.4 72 C 3.6 82, 1.6 92, -0.6 100 L 1.4 100 C 3.4 92, 5.6 82, 7.4 72 C 9 63, 10.4 53, 11.8 41 C 13.4 29, 15.6 15, 18.6 0 Z" fill="var(--art-e9b26a)" opacity=".9" />
          <path d="M17.6 0 C 14.8 15, 12.6 29, 11.2 41 C 9.8 53, 8.4 63, 6.8 72 C 5 82, 3 92, 0.8 100 L 1.6 100 C 3.8 92, 5.8 82, 7.6 72 C 9.2 63, 10.6 53, 12 41 C 13.4 29, 15.6 15, 18.6 0 Z" fill="var(--art-f27a1a)" opacity=".7" />
        </svg>

        <div className="relative z-[2] wrap">
          <div className="hero-split-text">
            <h1 id="hero-title" className="hero-split-h1">
              A community for AI/ML builders on AWS in{" "}
              <span className="hero-india">
                India
                <svg viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true" focusable="false">
                  <path d="M4 16 C80 6 190 4 296 10 L292 18 C190 12 90 14 8 22Z" fill="var(--art-f27a1a)" />
                </svg>
              </span>
            </h1>
            <p className="hero-split-lede"><b className="hero-tagline">{site.tagline}</b> Virtual and in-person events on AI and machine learning with AWS, across India. An official AWS User Group, led by the community, supported by AWS and open to everyone.</p>
            <div className="flex flex-wrap gap-3.5">
              <a href={site.meetupUrl} target="_blank" rel="noopener" className="btn btn-hero">
                Join on Meetup <Icon name="arrow" className="arrow size-[18px]" />
              <NewTab /></a>
              <Link href="/about" className="btn btn-outline-light">About the group</Link>
            </div>
          </div>
        </div>
      </section>
      <StatsBar />
    </>
  );
}
