import type { CSSProperties } from "react";
import { buttonVariants } from "@allfitone/react/components/button";
import { FoundationIcon } from "@allfitone/react/icons";
import { cn } from "@allfitone/react/lib/utils";

import { HeroLights } from "@/components/hero-lights";
import { ambassadorContactHref } from "@/lib/ambassadors/contact";
import type { AmbassadorProfile } from "@/lib/ambassadors/schema";
import { ambassadorPageContent, type Language } from "@/lib/content";

/** Accents and tildes decompose into combining marks, such as Á into A + U+0301. */
const combiningMark = /[\u0300-\u036f]/;

/** The name is the hero's one object: two lines as wide as its column allows. */
export function AmbassadorHero({ profile, language }: { profile: AmbassadorProfile; language: Language }) {
  const copy = profile.content[language];
  const { givenName, familyName } = profile.identity;
  // An accent on the second line rises into the first one, so only those names open the lines.
  const accented = combiningMark.test(familyName.normalize("NFD"));
  const letters = { "--ambassador-letters": Math.max(givenName.length, familyName.length) } as CSSProperties;

  return (
    <section className="hero landing-atmosphere ambassador-hero" aria-labelledby="ambassador-name">
      <HeroLights />
      <div className="landing-shell">
        <div className="hero-intro">
          {/* The space between the block-level names keeps the accessible name two words. */}
          <h1 id="ambassador-name" className={cn("ambassador-name", accented && "ambassador-name-accented")} style={letters}>
            <span className="hero-line"><span>{givenName}</span></span>{" "}
            <span className="hero-line"><span className="text-bolt">{familyName}</span></span>
          </h1>
          <p className="ambassador-role hero-enter">{copy.role}</p>
          <p className="hero-summary ambassador-lead hero-enter">{copy.lead}</p>
          <div style={{ "--i": 1 } as CSSProperties} className="hero-actions hero-enter">
            <a href={ambassadorContactHref(profile)} className={cn(buttonVariants({ size: "lg" }), "landing-action hero-action")}>
              {ambassadorPageContent[language].contact}
              <FoundationIcon name="forward" data-icon="inline-end" decorative />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
