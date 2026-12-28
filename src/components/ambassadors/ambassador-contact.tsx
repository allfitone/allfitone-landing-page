import { buttonVariants } from "@allfitone/react/components/button";
import { FoundationIcon } from "@allfitone/react/icons";
import { cn } from "@allfitone/react/lib/utils";

import { RevealTitle } from "@/components/reveal-title";
import { ambassadorContactHref } from "@/lib/ambassadors/contact";
import type { AmbassadorProfile } from "@/lib/ambassadors/schema";
import { ambassadorPageContent, content, type Language } from "@/lib/content";

/** The page's close, on the homepage's cyan card: email is the action, their own profiles sit under it. */
export function AmbassadorContact({ profile, language }: { profile: AmbassadorProfile; language: Language }) {
  const copy = profile.content[language];
  const linkedSocials = profile.socials.filter((social) => social.url);

  return (
    <section className="landing-shell landing-section">
      <div className="waitlist-card">
        <RevealTitle className="waitlist-title">{copy.contactTitle}</RevealTitle>
        <p className="waitlist-copy">{copy.contactBody}</p>
        <a href={ambassadorContactHref(profile)} className={cn(buttonVariants({ size: "lg" }), "landing-action waitlist-action")}>
          {ambassadorPageContent[language].contact}
          <FoundationIcon name="forward" data-icon="inline-end" decorative />
        </a>
        {linkedSocials.length > 0 && (
          <ul className="ambassador-socials">
            {linkedSocials.map((social) => (
              <li key={social.platform}>
                {/* The Design System has no brand marks, so the platform is named in text. */}
                <a className="ambassador-social" href={social.url} target="_blank" rel="noopener noreferrer">
                  <span>{social.platform}</span>
                  {social.handle && <span className="ambassador-social-handle">{social.handle}</span>}
                  <span className="sr-only"> {content[language].opensInNewTab}</span>
                  <FoundationIcon name="external" size="sm" decorative />
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
