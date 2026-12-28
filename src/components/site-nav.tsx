"use client";

import { useState } from "react";
import { BrandLockup } from "@allfitone/react/brand";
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

import { LanguageSwitch } from "@/components/language-switch";
import { NewTabHint } from "@/components/new-tab-hint";
import { content, type Language } from "@/lib/content";
import { spaceWaitlistLink, waitlistOpen } from "@/lib/waitlist";

/**
 * The navbar of the homepage and the company pages. It floats over the page, a bar on the
 * page's column; its dock takes no room, so the hero begins under it. `home` is the
 * homepage's path when the bar stands on another page, so its links lead to the sections there.
 */
export function SiteNav({ language, home = "" }: { language: Language; home?: string }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const copy = content[language];
  const closeMenu = () => setMenuOpen(false);
  const waitlistLink = spaceWaitlistLink(language);

  const primaryLinks = [
    ["#fitness-id", copy.navFitnessId, copy.fitnessIdLabel],
    ["#spot", copy.navSpot, copy.spotRole],
    ["#allfit-space", copy.navSpace, copy.appAudience],
    ["#allfit-studio", copy.navStudio, copy.studioAudience],
  ] as const;

  return (
    <div className="site-nav-dock">
      <div className="landing-shell">
        <nav
          className="site-nav site-grid items-center rounded-2xl bg-void/86 py-3.5 shadow-[0_18px_55px_rgba(3,7,19,.24)] backdrop-blur-xl"
          aria-label={copy.mainNavigation}
        >
          <a href={home || "#home"} className="col-span-6 flex min-h-11 items-center lg:col-span-3 lg:row-start-1" aria-label={copy.homeLink}>
            <BrandLockup surface="dark" className="h-8 w-auto" aria-hidden="true" />
          </a>

          {/* The links stay centred on the bar; the language switch and, below 1024px, the menu
              sit at its right end. */}
          <div className="col-span-6 hidden justify-center gap-6 text-xs font-bold uppercase tracking-[.12em] text-white/64 lg:col-start-4 lg:row-start-1 lg:flex">
            {primaryLinks.map(([href, label]) => (
              <a key={href} href={`${home}${href}`} className="nav-link inline-flex min-h-11 items-center">{label}</a>
            ))}
          </div>

          <div className="col-span-6 ml-auto flex items-center gap-3 lg:col-span-4 lg:col-start-9 lg:row-start-1 lg:gap-4">
            <div className="hidden min-[400px]:block">
              <LanguageSwitch language={language} label={copy.selectLanguage} />
            </div>
            {/* The bar carries no waitlist action: the announcement right above it and the hero
                already do. */}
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
                      <a key={href} href={`${home}${href}`} onClick={closeMenu} className="mobile-nav-link">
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
  );
}
