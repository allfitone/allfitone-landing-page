"use client";

import { useRef } from "react";
import { LazyMotion } from "motion/react";
import { ProductLockup, ProductWordmark } from "@allfitone/react/brand";
import { buttonVariants } from "@allfitone/react/components/button";
import { FoundationIcon } from "@allfitone/react/icons";
import { cn } from "@allfitone/react/lib/utils";

import { AnnouncementBar } from "@/components/announcement-bar";
import { FitnessIdSection } from "@/components/fitness-id-section";
import { HeroFitness } from "@/components/hero-fitness";
import { stagger, useLandingMotion } from "@/components/landing-motion";
import { NewTabHint } from "@/components/new-tab-hint";
import { RevealTitle } from "@/components/reveal-title";
import { useScrollSteps, type ScrollWindow } from "@/components/scroll-steps";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { SpacePhone } from "@/components/space-phone";
import { SpotSection } from "@/components/spot-section";
import { HeroLights } from "@/components/hero-lights";
import { StudioWindow } from "@/components/studio-window";
import { content, type Language, type LocalizedContent } from "@/lib/content";
import { productSiteUrl } from "@/lib/site-config";
import { spaceWaitlistLink, waitlistOpen } from "@/lib/waitlist";


/**
 * Every link to a product landing opens it in a new tab, so the visitor keeps their place
 * here. Pair it with the `external` icon and `NewTabHint` so the new tab is announced.
 */
function productSiteLink(product: "space" | "studio", language: Language) {
  return { href: productSiteUrl(product, language), target: "_blank", rel: "noopener noreferrer" } as const;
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
  const copy = content[language];
  useLandingMotion(language);

  const waitlistLink = spaceWaitlistLink(language);

  return (
    <LazyMotion features={loadMotionFeatures} strict>
    <main data-landing className="landing min-h-screen overflow-x-clip">
      {/* The announcement and the navbar stay with the reader, the navbar 16px under the
          announcement, or under the screen's edge once the reader closes it. */}
      <div className="site-top">
      {/* The launch offer, above everything, beside the way to the waitlist. With the
          waitlist closed, the bar goes with every other waitlist action. */}
      {waitlistOpen ? (
        <AnnouncementBar closeLabel={copy.closeAnnouncement}>
          <p>{copy.announcement}</p>
          <a {...waitlistLink} className="announcement-link">
            {copy.navAction}
            <NewTabHint copy={copy} />
            <FoundationIcon name="external" size="sm" decorative />
          </a>
        </AnnouncementBar>
      ) : null}

      <SiteNav language={language} />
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
            {/* The hero's one action is the page's conversion, the Allfit Space waitlist. Each
                product's landing is one step away in its column below. */}
            {waitlistOpen ? (
              <div style={stagger(1)} className="hero-actions hero-enter">
                <a {...waitlistLink} className={cn(buttonVariants({ size: "lg" }), "landing-action hero-action")}>
                  {copy.heroAction}
                  <NewTabHint copy={copy} />
                  <FoundationIcon name="external" data-icon="inline-end" decorative />
                </a>
              </div>
            ) : null}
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

      <SpotSection copy={copy} />
      <div className="landing-shell landing-section product-sections">
        <SpaceSection copy={copy} language={language} />
        <StudioSection copy={copy} language={language} />
      </div>
      {waitlistOpen ? <WaitlistSection copy={copy} language={language} /> : null}

      <SiteFooter language={language} />
    </main>
    </LazyMotion>
  );
}
