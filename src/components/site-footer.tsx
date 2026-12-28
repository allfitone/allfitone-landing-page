import Image from "next/image";
import Link from "next/link";
import { BrandLockup } from "@allfitone/react/brand";

import { contactPath } from "@/lib/contact";
import { content, type Language } from "@/lib/content";
import { legalChrome, legalDocumentSlugs, legalPath } from "@/lib/legal/documents";
import { aboutPath, localizedPath, siteConfig } from "@/lib/site-config";
import { waitlistOpen } from "@/lib/waitlist";

/**
 * The footer of the homepage, the company pages and the ambassador pages. It closes the page across its whole
 * width; its content keeps the column. `home` is the homepage's path when the footer stands
 * on another page, so its links to the homepage's sections lead there.
 */
export function SiteFooter({ language, home = "" }: { language: Language; home?: string }) {
  const copy = content[language];

  return (
    <footer id="footer" className="home-footer">
      <div className="landing-shell">
        <div className="home-footer-main">
          <div className="home-footer-brand">
            <BrandLockup surface="dark" className="site-nav-lockup" title="Allfit One" />
            <p className="home-footer-tagline" lang="en">{copy.tagline}</p>
          </div>

          <div className="home-footer-navs">
            <nav className="home-footer-nav" aria-label={copy.footerExplore}>
              <p className="home-footer-nav-title">{copy.footerExplore}</p>
              <a className="home-footer-link" href={`${home}#fitness-id`}>{copy.navFitnessId}</a>
              <a className="home-footer-link" href={`${home}#spot`}>{copy.navSpot}</a>
              <a className="home-footer-link" href={`${home}#allfit-space`}>{copy.navSpace}</a>
              <a className="home-footer-link" href={`${home}#allfit-studio`}>{copy.navStudio}</a>
              {waitlistOpen ? <a className="home-footer-link" href={`${home}#waitlist`}>{copy.statusLabel}</a> : null}
            </nav>

            <nav className="home-footer-nav" aria-label={copy.footerCompany}>
              <p className="home-footer-nav-title">{copy.footerCompany}</p>
              <Link className="home-footer-link" href={localizedPath(language, aboutPath)}>{copy.about}</Link>
              <Link className="home-footer-link" href={localizedPath(language, contactPath)}>{copy.contact}</Link>
            </nav>

            <nav className="home-footer-nav" aria-label={copy.socialNavigation}>
              <p className="home-footer-nav-title">{copy.footerSocial}</p>
              <a className="home-footer-link" href={siteConfig.social.instagram} target="_blank" rel="noopener noreferrer" aria-label={copy.instagramLabel}>Instagram</a>
              <a className="home-footer-link" href={siteConfig.social.tiktok} target="_blank" rel="noopener noreferrer" aria-label={copy.tiktokLabel}>TikTok</a>
              <a className="home-footer-link" href={siteConfig.social.linkedin} target="_blank" rel="noopener noreferrer" aria-label={copy.linkedinLabel}>LinkedIn</a>
            </nav>

            <nav className="home-footer-nav" aria-label={copy.footerLegal}>
              <p className="home-footer-nav-title">{copy.footerLegal}</p>
              {legalDocumentSlugs.map((slug) => (
                <Link key={slug} className="home-footer-link" href={localizedPath(language, legalPath(slug))}>
                  {legalChrome[language].names[slug]}
                </Link>
              ))}
            </nav>
          </div>
        </div>

        <div className="home-footer-partner">
          <Image
            className="home-footer-inception"
            src="/partners/nvidia-inception-program-logo-white.png"
            alt={copy.inceptionLogoAlt}
            width={526}
            height={181}
          />
          <div>
            <p className="home-footer-partner-copy">{copy.inceptionMember}</p>
            <p className="home-footer-partner-legal" lang="en">{copy.nvidiaTrademarks}</p>
          </div>
        </div>

        <p className="home-footer-meta">© 2026 Allfit One</p>
      </div>
    </footer>
  );
}
