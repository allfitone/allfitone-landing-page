import type { CSSProperties } from "react";
import { buttonVariants } from "@allfitone/react/components/button";
import { FoundationIcon } from "@allfitone/react/icons";
import { cn } from "@allfitone/react/lib/utils";

import { HeroLights } from "@/components/hero-lights";
import type { AmbassadorProfile } from "@/lib/ambassadors/schema";
import { content, type Language } from "@/lib/content";

/** Accents and tildes decompose into combining marks, such as Á into A + U+0301. */
const combiningMark = /[\u0300-\u036f]/;

/** The Design System has no brand marks, so Instagram's camera is drawn here, in the icon set's line. */
function InstagramGlyph() {
  return (
    <svg className="ambassador-instagram" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.5" />
      <path d="M17.25 6.75h.01" />
    </svg>
  );
}

/** The name is the hero's one object: two lines as wide as its column allows. */
export function AmbassadorHero({ profile, language }: { profile: AmbassadorProfile; language: Language }) {
  const copy = profile.content[language];
  const { givenName, familyName } = profile.identity;
  // An accent on the second line rises into the first one, so only those names open the lines.
  const accented = combiningMark.test(familyName.normalize("NFD"));
  const letters = { "--title-letters": Math.max(givenName.length, familyName.length) } as CSSProperties;

  return (
    <section className="hero landing-atmosphere page-hero" aria-labelledby="ambassador-name">
      <HeroLights />
      <div className="landing-shell">
        <div className="hero-intro">
          {/* The space between the block-level names keeps the accessible name two words. */}
          <h1 id="ambassador-name" className={cn("page-hero-title", accented && "page-hero-title-accented")} style={letters}>
            <span className="hero-line"><span>{givenName}</span></span>{" "}
            <span className="hero-line"><span className="text-bolt">{familyName}</span></span>
          </h1>
          <p className="ambassador-role hero-enter">{copy.role}</p>
          <p className="hero-summary ambassador-lead hero-enter">{copy.lead}</p>
          <div style={{ "--i": 1 } as CSSProperties} className="hero-actions hero-enter">
            <a
              href={`https://www.instagram.com/${profile.instagram}/`}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonVariants({ size: "lg" }), "landing-action hero-action")}
            >
              <InstagramGlyph />
              Instagram
              <span className="sr-only"> {content[language].opensInNewTab}</span>
              <FoundationIcon name="external" data-icon="inline-end" decorative />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
