import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FoundationIcon } from "@allfitone/react/icons";

import { LegalContents } from "@/components/legal/legal-contents";
import { SubpageFooter, SubpageHeader } from "@/components/subpage-chrome";
import { aiInformation, aiInformationPath } from "@/lib/ai-information";
import { content, isLanguage, languages, ogLocales } from "@/lib/content";
import { languageAlternates, localizedPath, shareImage, siteConfig } from "@/lib/site-config";

export async function generateMetadata({ params }: PageProps<"/[lang]/ai-information">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  const { metaTitle: title, metaDescription: description } = aiInformation[lang];
  const url = localizedPath(lang, aiInformationPath);
  const images = [shareImage(lang)];
  return {
    title,
    description,
    alternates: { canonical: url, languages: languageAlternates(aiInformationPath) },
    robots: { index: true, follow: true },
    openGraph: {
      type: "article",
      url,
      siteName: siteConfig.name,
      title,
      description,
      locale: ogLocales[lang],
      alternateLocale: languages.filter((other) => other !== lang).map((other) => ogLocales[other]),
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

/** Allfit One in facts, for AI assistants: a document on the legal pages' layout. */
export default async function AiInformationPage({ params }: PageProps<"/[lang]/ai-information">) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  const copy = aiInformation[lang];
  const contents = [
    ...copy.sections.map(({ id, title }) => [`#${id}`, title] as const),
    ["#sources", copy.sourcesTitle] as const,
  ];

  return (
    <div className="subpage legal-page">
      <SubpageHeader language={lang} />

      <main className="site-grid legal-layout">
        <header className="legal-intro">
          <h1 className="legal-title">{copy.title}</h1>
          <p className="legal-lead">{copy.lead}</p>
        </header>

        <LegalContents label={copy.contents} entries={contents} />

        <div className="legal-document">
          {copy.sections.map(({ id, title, paragraphs, facts, items }, index) => (
            <section key={id} id={id} className="legal-section" aria-labelledby={`${id}-title`}>
              <h2 id={`${id}-title`}>{title}</h2>
              {index === 0 ? <p className="legal-text">{copy.summary}</p> : null}
              {paragraphs?.map((paragraph) => (
                <p key={paragraph} className="legal-text">{paragraph}</p>
              ))}
              {facts ? (
                <dl className="fact-rows">
                  {facts.map(([term, value]) => (
                    <div key={term}>
                      <dt>{term}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
              {items ? (
                <ul className="legal-list">
                  {items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}

          <section id="sources" className="legal-section" aria-labelledby="sources-title">
            <h2 id="sources-title">{copy.sourcesTitle}</h2>
            <ul className="source-links">
              {copy.sources.map(({ label, href }) => {
                const external = !href.startsWith(siteConfig.url);
                return (
                  <li key={href}>
                    <a
                      href={external ? href : href.slice(siteConfig.url.length)}
                      className="legal-section-link"
                      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    >
                      {label}
                      <FoundationIcon name={external ? "external" : "forward"} size="sm" decorative />
                      {external ? <span className="sr-only">{content[lang].opensInNewTab}</span> : null}
                    </a>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </main>

      <SubpageFooter language={lang} />
    </div>
  );
}
