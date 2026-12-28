import type { Language } from "@/lib/content";

// Titles separate their parts with « | »; see `src/lib/page-title.ts`.
const seo = {
  es: {
    title: "Allfit One | El ecosistema donde el fitness se conecta",
    description:
      "Allfit One conecta personas, profesionales y organizaciones alrededor de una identidad fitness portátil: Allfit Space para vivir el fitness y Allfit Studio para gestionarlo.",
  },
  en: {
    title: "Allfit One | The ecosystem where fitness connects",
    description:
      "Allfit One connects people, professionals and organizations around a portable fitness identity: Allfit Space to live fitness and Allfit Studio to manage it.",
  },
} as const satisfies Record<Language, { title: string; description: string }>;

export const siteConfig = {
  name: "Allfit One",
  url: "https://www.allfit.one",
  seo,
  /** Default-language SEO copy for surfaces without a URL language, such as the web manifest. */
  title: seo.es.title,
  description: seo.es.description,
  email: "hello@allfit.one",
  social: {
    instagram: "https://www.instagram.com/allfitone/",
    tiktok: "https://www.tiktok.com/@allfitone",
    linkedin: "https://www.linkedin.com/company/allfitone/",
  },
  /** Each product's own landing. Both answer under `/es` and `/en`, like this site. */
  products: {
    space: "https://space.allfit.one",
    studio: "https://studio.allfit.one",
  },
} as const;

/** A product's landing in the given language, e.g. `https://studio.allfit.one/en`. */
export function productSiteUrl(product: keyof typeof siteConfig.products, language: Language) {
  return `${siteConfig.products[product]}/${language}`;
}

const shareImageAlt = {
  es: "Allfit One, el ecosistema donde el fitness se conecta: el panel de Allfit Studio con la app Allfit Space delante, en un teléfono.",
  en: "Allfit One, the ecosystem where fitness connects: the Allfit Studio panel with the Allfit Space app in front of it, on a phone.",
} as const satisfies Record<Language, string>;

// Apps keep a preview by its image's address, so a file never changes in place:
// its name carries a hash of its content, and a new picture is a new name.
const shareImageFile = {
  es: "allfit-one-share-es.6cfb3eda.png",
  en: "allfit-one-share-en.bd93d8ec.png",
} as const satisfies Record<Language, string>;

/**
 * The shared social preview, the logo over the site's title in each language. It is declared explicitly
 * because a page that sets its own openGraph or twitter metadata replaces the inherited object, image included.
 */
export function shareImage(language: Language) {
  return { url: `/social/${shareImageFile[language]}`, width: 1200, height: 630, type: "image/png", alt: shareImageAlt[language] };
}

/** Builds the public path of a page in the given language, e.g. `/en/legal/privacy`. */
export function localizedPath(language: Language, path = "") {
  return `/${language}${path}`;
}

/** The company page, in both languages. */
export const aboutPath = "/about";

/** hreflang alternates for a page, with the language-negotiating root as x-default for the homepage. */
export function languageAlternates(path = "") {
  return {
    es: localizedPath("es", path),
    en: localizedPath("en", path),
    "x-default": path ? localizedPath("es", path) : "/",
  };
}
