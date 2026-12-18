"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { LazyMotion } from "motion/react";
import { BrandLockup, ProductLockup, ProductWordmark } from "@allfitone/react/brand";
import { buttonVariants } from "@allfitone/react/components/button";
import { IconButton } from "@allfitone/react/components/icon-button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@allfitone/react/components/sheet";
import { FoundationIcon } from "@allfitone/react/icons";
import { cn } from "@allfitone/react/lib/utils";

import { FitnessIdSection } from "@/components/fitness-id-section";
import { HeroFitness } from "@/components/hero-fitness";
import { stagger, useLandingMotion } from "@/components/landing-motion";
import { LanguageSwitch } from "@/components/language-switch";
import { RevealTitle } from "@/components/reveal-title";
import { useScrollSteps, type ScrollWindow } from "@/components/scroll-steps";
import { SpacePhone } from "@/components/space-phone";
import { HeroLights } from "@/components/hero-lights";
import { StudioWindow } from "@/components/studio-window";
import { content, type Language, type LocalizedContent } from "@/lib/content";
import { legalChrome, legalDocumentSlugs, legalPath } from "@/lib/legal/documents";
import { localizedPath, productSiteUrl, siteConfig } from "@/lib/site-config";
import { spaceWaitlistUrl, waitlistOpen } from "@/lib/waitlist";


/**
 * Every link to a product landing opens it in a new tab, so the visitor keeps their place
 * here. Pair it with the `external` icon and `NewTabHint` so the new tab is announced.
 */
function productSiteLink(product: "space" | "studio", language: Language) {
  return { href: productSiteUrl(product, language), target: "_blank", rel: "noopener noreferrer" } as const;
}

/** The Allfit Space waitlist, on space.allfit.one: every waitlist action here opens it, in a new tab. */
function spaceWaitlistLink(language: Language) {
  return { href: spaceWaitlistUrl(language), target: "_blank", rel: "noopener noreferrer" } as const;
}

function NewTabHint({ copy }: { copy: LocalizedContent }) {
  return <span className="sr-only"> {copy.opensInNewTab}</span>;
}

/**
 * The ledger's five figures are struck out, top to bottom, while its list climbs from 70%
 * of the viewport until its foot reaches 45%: the stretch in which every row is in view.
 */
const ledgerWindow: ScrollWindow = ["start 0.7", "end 0.45"];
const leftBehindStarts = [0.08, 0.28, 0.48, 0.68, 0.88] as const;

function ProblemSection({ copy }: { copy: LocalizedContent }) {
  const list = useRef<HTMLDListElement>(null);
  const leftBehind = useScrollSteps(list, ledgerWindow, leftBehindStarts);

  return (
    <section id="problem" className="landing-shell landing-section">
      <div className="section-head">
        <RevealTitle className="landing-title">{copy.problemTitle}</RevealTitle>
        <p className="landing-lead">{copy.problemCopy}</p>
      </div>

      {/* A handover ledger spoken to the reader, like the title: what you take from the
          gym you leave (nothing) beside what stays there, in figures rather than categories.
          The Fitness ID card in the next section holds the same kinds of data, kept.
          The ledger acts: as it crosses the viewport its figures are struck out one by one. */}
      <div className="ledger" data-left-behind={leftBehind}>
        <div className="ledger-keep">
          <p className="ledger-label">{copy.problemKeepLabel}</p>
          <p className="ledger-keep-value">{copy.problemKeepValue}</p>
        </div>
        <div className="ledger-lose">
          <p className="ledger-label">{copy.problemLoseLabel}</p>
          <dl ref={list} className="ledger-list">
            {copy.problemLoseItems.map(([item, value], index) => (
              <div key={item} className="ledger-item" data-left={index < leftBehind ? "true" : undefined}>
                <dt>{item}</dt>
                <dd className="ledger-value">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

/** Motion's features arrive after the page is interactive; until then every object renders at rest. */
const loadMotionFeatures = () => import("@/components/motion-features").then((features) => features.default);

/**
 * Three sets are logged while the top of the phone climbs from 40% of the viewport to
 * 10%. In that stretch the session's totals, near the top of the screen, are clear of
 * the top of the window and the rows being ticked, lower down, are above the fold, on a
 * phone and on a short laptop alike.
 */
const phoneWindow: ScrollWindow = ["start 0.4", "start 0.1"];
const loggedSetStarts = [0.2, 0.53, 0.87] as const;

function SpaceSection({ copy, language }: { copy: LocalizedContent; language: Language }) {
  const phone = useRef<HTMLDivElement>(null);
  const logged = useScrollSteps(phone, phoneWindow, loggedSetStarts);

  return (
    <section id="allfit-space" className="space-section">
      <div className="space-section-copy">
        <ProductWordmark product="space" surface="light" className="product-wordmark" title={copy.appSectionLabel} />
        <RevealTitle className="landing-title">{copy.appSectionTitle}</RevealTitle>
        <p className="landing-lead">{copy.appSectionCopy}</p>
        <a {...productSiteLink("space", language)} className="inline-link inline-link-on-light">
          {copy.spaceSectionLink}
          <NewTabHint copy={copy} />
          <FoundationIcon name="external" size="sm" decorative />
        </a>
      </div>

      {/* The section's one object is the app itself: the Space landing's phone, with a
          session under way, standing on its own ground and cut by the card's foot. The
          phone does not enter: it logs sets as the reader scrolls. */}
      <div className="space-section-media">
        <div ref={phone} className="space-phone-anchor">
          <SpacePhone alt={copy.spacePhoneAlt} logged={logged} />
        </div>
      </div>
    </section>
  );
}

function StudioSection({ copy, language }: { copy: LocalizedContent; language: Language }) {
  return (
    <section id="allfit-studio" className="studio-section landing-atmosphere">
      <span id="allfit-os" className="legacy-section-anchor" aria-hidden="true" />
      <div className="studio-section-head">
        <div className="studio-section-title">
          <ProductWordmark product="studio" surface="dark" className="product-wordmark" title={copy.studioSectionLabel} />
          <RevealTitle className="landing-title">{copy.studioSectionTitle}</RevealTitle>
        </div>
        <div className="studio-section-copy">
          <p className="landing-lead">{copy.studioSectionCopy}</p>
          <a {...productSiteLink("studio", language)} className="inline-link">
            {copy.studioSectionLink}
            <NewTabHint copy={copy} />
            <FoundationIcon name="external" size="sm" decorative />
          </a>
        </div>
      </div>

      {/* The section's one object is the product: a window on the real app, running off
          the card's right edge and cut by its foot. The window does not enter: its page is
          read down as the reader scrolls. */}
      <div className="studio-section-media">
        <StudioWindow alt={copy.studioWindowAlt} />
      </div>
    </section>
  );
}

function WaitlistSection({ copy, language }: { copy: LocalizedContent; language: Language }) {
  return (
    <section id="waitlist" className="landing-shell landing-section">
      {/* The page's close, on the brand's cyan. The form lives on space.allfit.one, so
          here the offer is stated and the action opens it. */}
      <div className="waitlist-card">
        <RevealTitle className="waitlist-title">{copy.statusTitle}</RevealTitle>
        <p className="waitlist-copy">{copy.statusCopy}</p>
        <p className="waitlist-offer">{copy.waitlistOffer}</p>
        <a {...spaceWaitlistLink(language)} className={cn(buttonVariants({ size: "lg" }), "landing-action waitlist-action")}>
          {copy.heroAction}
          <NewTabHint copy={copy} />
          <FoundationIcon name="external" data-icon="inline-end" decorative />
        </a>
      </div>
    </section>
  );
}

export function LandingPage({ language }: { language: Language }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const copy = content[language];
  useLandingMotion(language);

  const closeMenu = () => setMenuOpen(false);
  const waitlistLink = spaceWaitlistLink(language);

  const primaryLinks = [
    ["#fitness-id", copy.navFitnessId, copy.fitnessIdLabel],
    ["#allfit-space", copy.navSpace, copy.appAudience],
    ["#allfit-studio", copy.navStudio, copy.studioAudience],
  ] as const;

  return (
    <LazyMotion features={loadMotionFeatures} strict>
    <main data-landing className="landing min-h-screen overflow-x-clip">
      {/* The launch offer, above everything, beside the way to the waitlist. Closed, the
          bar goes with every other waitlist action. */}
      {waitlistOpen ? (
        <div className="announcement">
          <p>{copy.announcement}</p>
          <a {...waitlistLink} className="announcement-link">
            {copy.navAction}
            <NewTabHint copy={copy} />
            <FoundationIcon name="external" size="sm" decorative />
          </a>
        </div>
      ) : null}

      {/* The navbar floats over the page and stays with the reader: a bar on the page's
          column, under the announcement at the top and 16px from the edge after it. Its
          dock takes no room, so the hero begins under it. */}
      <div className="site-nav-dock">
        <div className="landing-shell">
          <nav
            className="site-nav site-grid items-center rounded-2xl bg-void/86 py-3.5 shadow-[0_18px_55px_rgba(3,7,19,.24)] backdrop-blur-xl"
            aria-label={copy.mainNavigation}
          >
            <a href="#home" className="col-span-6 flex min-h-11 items-center lg:col-span-3 lg:row-start-1" aria-label={copy.homeLink}>
              <BrandLockup surface="dark" className="h-8 w-auto" aria-hidden="true" />
            </a>

            {/* The links stay centred on the bar; the actions take one extra column on the right,
                overlapping the links' area where it is empty, so the waitlist action never wraps
                or spills past the bar at 1024px. */}
            <div className="col-span-6 hidden justify-center gap-6 text-xs font-bold uppercase tracking-[.12em] text-white/64 lg:col-start-4 lg:row-start-1 lg:flex">
              {primaryLinks.map(([href, label]) => (
                <a key={href} href={href} className="nav-link inline-flex min-h-11 items-center">{label}</a>
              ))}
            </div>

            <div className="col-span-6 ml-auto flex items-center gap-3 lg:col-span-4 lg:col-start-9 lg:row-start-1 lg:gap-4">
              <div className="hidden min-[400px]:block">
                <LanguageSwitch language={language} label={copy.selectLanguage} />
              </div>
              {/* The navbar's action is the page's conversion: it opens the Allfit Space waitlist, like
                  the hero's. While the waitlist is closed there is no action. */}
              {waitlistOpen ? (
                <a {...waitlistLink} className="ml-auto hidden min-h-11 items-center gap-2 whitespace-nowrap text-xs font-extrabold uppercase tracking-[.12em] text-white sm:flex">
                  {copy.navAction}
                  <NewTabHint copy={copy} />
                  <FoundationIcon name="external" size="sm" className="text-bolt" decorative />
                </a>
              ) : null}
              <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
                <SheetTrigger
                  render={<IconButton aria-label={copy.openMenu} variant="outline" className="ml-auto sm:ml-0 lg:hidden" />}
                >
                  <FoundationIcon name="menu" size="sm" decorative />
                </SheetTrigger>
                <SheetContent id="mobile-navigation" side="right" showCloseButton={false} className="site-mobile-sheet lg:hidden">
                  <SheetHeader className="sr-only">
                    <SheetTitle>{copy.mainNavigation}</SheetTitle>
                    <SheetDescription>{copy.menuDescription}</SheetDescription>
                  </SheetHeader>
                  <div className="site-mobile-sheet-bar">
                    <BrandLockup surface="dark" className="h-8 w-auto" aria-hidden="true" />
                    <div className="ml-auto flex items-center gap-3">
                      <div className="hidden min-[400px]:block">
                        <LanguageSwitch language={language} label={copy.selectLanguage} />
                      </div>
                      <SheetClose render={<IconButton aria-label={copy.closeMenu} variant="outline" />}>
                        <FoundationIcon name="close" size="sm" decorative />
                      </SheetClose>
                    </div>
                  </div>
                  <div className="site-mobile-sheet-content">
                    <nav className="flex flex-col" aria-label={copy.mobileNavigation}>
                      {primaryLinks.map(([href, label, audience]) => (
                        <a key={href} href={href} onClick={closeMenu} className="mobile-nav-link">
                          <span>{label}</span>
                          <span className="mobile-nav-audience">{audience}</span>
                        </a>
                      ))}
                    </nav>
                    <div className="mt-10">
                      <div className="mb-6 min-[400px]:hidden">
                        <LanguageSwitch language={language} label={copy.selectLanguage} />
                      </div>
                      {waitlistOpen ? (
                        <>
                          <p className="mb-4 text-[11px] font-bold uppercase tracking-[.14em] text-white/64">{copy.tagline}</p>
                          <a {...waitlistLink} onClick={closeMenu} className={cn(buttonVariants({ size: "lg" }), "w-full")}>
                            {copy.heroAction}
                            <NewTabHint copy={copy} />
                            <FoundationIcon name="external" data-icon="inline-end" decorative />
                          </a>
                        </>
                      ) : null}
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </nav>
        </div>
      </div>

      <section id="home" className="hero landing-atmosphere">
        <HeroLights />
        <div className="landing-shell">
          <div className="hero-intro">
            <h1 className="hero-title" lang="en" aria-label={copy.tagline}>
              <span className="hero-line"><span>ALL THE <HeroFitness /></span></span>
              <span className="hero-line"><span className="text-bolt">IN ONE PLACE.</span></span>
            </h1>
            <p className="hero-summary hero-enter">{copy.heroLead}</p>
            {/* Both products are one step away: the waitlist for Allfit Space, and Allfit
                Studio's own landing. */}
            <div style={stagger(1)} className="hero-actions hero-enter">
              {waitlistOpen ? (
                <a {...waitlistLink} className={cn(buttonVariants({ size: "lg" }), "landing-action hero-action")}>
                  {copy.heroAction}
                  <NewTabHint copy={copy} />
                  <FoundationIcon name="external" data-icon="inline-end" decorative />
                </a>
              ) : null}
              <a {...productSiteLink("studio", language)} className={cn(buttonVariants({ variant: "outline", size: "lg" }), "landing-action landing-action-ghost hero-action")}>
                {copy.studioLink}
                <NewTabHint copy={copy} />
                <FoundationIcon name="external" data-icon="inline-end" decorative />
              </a>
            </div>
            <p style={stagger(2)} className="hero-partner hero-enter">{copy.inceptionMember}</p>
          </div>

          {/* The two products, side by side and with equal weight: a column each, a
              hairline between them. Copy alone: the products themselves are shown
              working in the sections below. */}
          <div className="product-columns">
            <article className="product-column">
              <h2 aria-label="Allfit Space">
                <ProductLockup product="space" surface="dark" className="product-column-lockup" aria-hidden="true" />
              </h2>
              <p className="product-column-audience">{copy.appFor}</p>
              <p className="product-column-description">{copy.appDescription}</p>
              <a {...productSiteLink("space", language)} className="product-column-link">
                {copy.spaceLink}
                <NewTabHint copy={copy} />
                <FoundationIcon name="external" decorative />
              </a>
            </article>

            <article className="product-column">
              <h2 aria-label="Allfit Studio">
                <ProductLockup product="studio" surface="dark" className="product-column-lockup" aria-hidden="true" />
              </h2>
              <p className="product-column-audience">{copy.studioFor}</p>
              <p className="product-column-description">{copy.studioDescription}</p>
              <a {...productSiteLink("studio", language)} className="product-column-link">
                {copy.studioLink}
                <NewTabHint copy={copy} />
                <FoundationIcon name="external" decorative />
              </a>
            </article>
          </div>
        </div>
      </section>

      <ProblemSection copy={copy} />
      <FitnessIdSection copy={copy} />
      <div className="landing-shell landing-section product-sections">
        <SpaceSection copy={copy} language={language} />
        <StudioSection copy={copy} language={language} />
      </div>
      {waitlistOpen ? <WaitlistSection copy={copy} language={language} /> : null}

      {/* The footer closes the page across its whole width; its content keeps the column. */}
      <footer id="footer" className="home-footer">
        <div className="landing-shell">
          <div className="home-footer-main">
            <div className="home-footer-brand">
              <BrandLockup surface="dark" className="site-nav-lockup" title="Allfit One" />
              <p className="home-footer-tagline" lang="en">{copy.tagline}</p>
            </div>

            <nav className="home-footer-nav" aria-label={copy.footerExplore}>
              <p className="home-footer-nav-title">{copy.footerExplore}</p>
              <a className="home-footer-link" href="#fitness-id">{copy.navFitnessId}</a>
              <a className="home-footer-link" href="#allfit-space">{copy.navSpace}</a>
              <a className="home-footer-link" href="#allfit-studio">{copy.navStudio}</a>
              {waitlistOpen ? <a className="home-footer-link" href="#waitlist">{copy.statusLabel}</a> : null}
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

          <div className="home-footer-partner">
            <Image
              className="home-footer-badge"
              src="/partners/nvidia-inception-program-badge.svg"
              alt={copy.inceptionBadgeAlt}
              width={500}
              height={216}
            />
            <div>
              <p className="home-footer-partner-copy">{copy.inceptionMember}</p>
              <p className="home-footer-partner-legal" lang="en">{copy.nvidiaTrademarks}</p>
            </div>
          </div>

          <p className="home-footer-meta">© 2026 Allfit One</p>
        </div>
      </footer>
    </main>
    </LazyMotion>
  );
}
