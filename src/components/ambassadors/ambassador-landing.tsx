import Link from "next/link";
import { BrandLockup } from "@allfitone/react/brand";

import { AmbassadorAbout } from "@/components/ambassadors/ambassador-about";
import { AmbassadorContact } from "@/components/ambassadors/ambassador-contact";
import { AmbassadorHero } from "@/components/ambassadors/ambassador-hero";
import { LandingFrame } from "@/components/landing-frame";
import { LanguageSwitch } from "@/components/language-switch";
import { SiteFooter } from "@/components/site-footer";
import type { AmbassadorProfile } from "@/lib/ambassadors/schema";
import { content, type Language } from "@/lib/content";
import { localizedPath, siteConfig } from "@/lib/site-config";

/**
 * The one template every ambassador page renders, built from the homepage's own pieces: the
 * floating bar, the hero's ground, the light and the dark card, the cyan close and the footer.
 * Profiles supply data only; a section without content is left out instead of rendering empty.
 */
export function AmbassadorLanding({ profile, language }: { profile: AmbassadorProfile; language: Language }) {
  const home = localizedPath(language);

  return (
    <LandingFrame language={language}>
      <header className="site-top">
        <div className="site-nav-dock">
          <div className="landing-shell">
            <div className="site-nav ambassador-nav">
              <Link href={home} className="ambassador-nav-brand" aria-label={siteConfig.name}>
                <BrandLockup surface="dark" className="h-8 w-auto" aria-hidden="true" />
              </Link>
              <LanguageSwitch language={language} label={content[language].selectLanguage} />
            </div>
          </div>
        </div>
      </header>

      <AmbassadorHero profile={profile} language={language} />
      <AmbassadorAbout profile={profile} language={language} />
      <AmbassadorContact profile={profile} language={language} />
      <SiteFooter language={language} home={home} />
    </LandingFrame>
  );
}
