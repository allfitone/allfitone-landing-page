import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { HeroLights } from "@/components/hero-lights";
import { LandingFrame } from "@/components/landing-frame";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { content, isLanguage, ogLocales } from "@/lib/content";
import { aboutPath, languageAlternates, localizedPath, shareImage, siteConfig } from "@/lib/site-config";

/** The page holds its title alone, so it stays out of search and the sitemap until it has content. */
export async function generateMetadata({ params }: PageProps<"/[lang]/about">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  const title = `${content[lang].about} | ${siteConfig.name}`;
  const { description } = siteConfig.seo[lang];
  const url = localizedPath(lang, aboutPath);

  return {
    title,
    description,
    alternates: { canonical: url, languages: languageAlternates(aboutPath) },
    robots: { index: false, follow: true },
    openGraph: { type: "website", url, siteName: siteConfig.name, title, description, locale: ogLocales[lang], images: [shareImage(lang)] },
    twitter: { card: "summary_large_image", title, description, images: [shareImage(lang)] },
  };
}

export default async function AboutPage({ params }: PageProps<"/[lang]/about">) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  const home = localizedPath(lang);
  const title = content[lang].about;

  return (
    <LandingFrame language={lang}>
      <div className="site-top">
        <SiteNav language={lang} home={home} />
      </div>
      <section className="hero landing-atmosphere page-hero" aria-labelledby="about-title">
        <HeroLights />
        <div className="landing-shell">
          <div className="hero-intro">
            <h1 id="about-title" className="page-hero-title" style={{ "--title-letters": title.length } as CSSProperties}>
              <span className="hero-line"><span>{title}</span></span>
            </h1>
          </div>
        </div>
      </section>
      <SiteFooter language={lang} home={home} />
    </LandingFrame>
  );
}
