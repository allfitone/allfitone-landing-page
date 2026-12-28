import type { Language } from "@/lib/content";
import { foreignTitleSeparator } from "../page-title.ts";

/*
 * Data contract for ambassador profiles. Its only runtime import, `page-title.ts`, has
 * none of its own, so the Node scripts in `scripts/ambassadors/` load it directly
 * through type stripping and apply exactly the rules the site applies at build time.
 */

const languageKeys = { es: true, en: true } as const satisfies Record<Language, true>;
export const ambassadorLanguages = Object.keys(languageKeys) as Language[];

/** `draft` and `review` render only in local development; `published` is reachable in production. */
export const ambassadorStatuses = ["draft", "review", "published"] as const;
export type AmbassadorStatus = (typeof ambassadorStatuses)[number];

/** The steps of the method sit side by side on the desktop card, which holds up to four. */
export const ambassadorLimits = { methodSteps: 4 } as const;

export type Localized<T> = Record<Language, T>;

export type AmbassadorSocial = {
  platform: string;
  handle: string;
  /** Profiles without a URL stay hidden until the link is confirmed. */
  url?: string;
};

export type AmbassadorMethodStep = {
  title: string;
  body: string;
};

export type AmbassadorCopy = {
  metaTitle: string;
  metaDescription: string;
  role: string;
  lead: string;
  statement: string;
  aboutBody: string[];
  methodTitle: string;
  method: AmbassadorMethodStep[];
  contactTitle: string;
  contactBody: string;
};

export type AmbassadorProfile = {
  slug: string;
  status: AmbassadorStatus;
  identity: { givenName: string; familyName: string };
  socials: AmbassadorSocial[];
  content: Localized<AmbassadorCopy>;
};

export type AmbassadorValidation = {
  /** Null when there are errors. */
  profile: AmbassadorProfile | null;
  /** Problems that make the data unusable in any status. */
  errors: string[];
  /** Required copy that is still empty. Allowed in `draft`, blocking for `review` and `published`. */
  pending: string[];
};

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

type Issues = Pick<AmbassadorValidation, "errors" | "pending">;
type Shape = { required: readonly string[]; optional?: readonly string[] };
type Field = Record<string, unknown>;

function isRecord(value: unknown): value is Field {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readRecord(value: unknown, path: string, shape: Shape, issues: Issues): Field | null {
  if (!isRecord(value)) {
    issues.errors.push(`${path}: expected an object`);
    return null;
  }
  const allowed = [...shape.required, ...(shape.optional ?? [])];
  for (const key of Object.keys(value)) {
    if (!allowed.includes(key)) issues.errors.push(`${path}.${key}: unknown field`);
  }
  for (const key of shape.required) {
    if (!(key in value)) issues.errors.push(`${path}.${key}: missing field`);
  }
  return value;
}

/** Reads text; an empty required value is pending rather than an error. */
function readText(value: unknown, path: string, issues: Issues, required = true): string {
  if (typeof value !== "string") {
    issues.errors.push(`${path}: expected text`);
    return "";
  }
  if (required && value.trim() === "") issues.pending.push(path);
  return value;
}

function readList<T>(value: unknown, path: string, issues: Issues, read: (item: unknown, itemPath: string) => T): T[] {
  if (!Array.isArray(value)) {
    issues.errors.push(`${path}: expected a list`);
    return [];
  }
  return value.map((item, index) => read(item, `${path}[${index}]`));
}

function readTextList(value: unknown, path: string, issues: Issues, { min = 0 } = {}): string[] {
  const items = readList(value, path, issues, (item, itemPath) => readText(item, itemPath, issues));
  if (Array.isArray(value) && items.length < min) issues.pending.push(path);
  return items;
}

function readLocalized<T>(value: unknown, path: string, issues: Issues, read: (item: unknown, itemPath: string) => T): Localized<T> | null {
  const record = readRecord(value, path, { required: ambassadorLanguages }, issues);
  if (!record) return null;
  const entries = ambassadorLanguages.map((language) => [language, read(record[language], `${path}.${language}`)] as const);
  return Object.fromEntries(entries) as Localized<T>;
}

/** Every language must describe the same structure, item for item. */
function checkParity<T>(localized: Localized<T>, select: (value: T) => unknown[], path: string, issues: Issues) {
  const [first, ...rest] = ambassadorLanguages;
  const expected = select(localized[first]).length;
  for (const language of rest) {
    const actual = select(localized[language]).length;
    if (actual !== expected) issues.errors.push(`${path}: ${first} has ${expected} items and ${language} has ${actual}`);
  }
}

function readSocial(value: unknown, path: string, issues: Issues): AmbassadorSocial | null {
  const record = readRecord(value, path, { required: ["platform", "handle"], optional: ["url"] }, issues);
  if (!record) return null;
  const social: AmbassadorSocial = {
    platform: readText(record.platform, `${path}.platform`, issues),
    handle: readText(record.handle, `${path}.handle`, issues, false),
  };
  const url = record.url === undefined ? "" : readText(record.url, `${path}.url`, issues, false);
  if (url) {
    if (!URL.canParse(url) || new URL(url).protocol !== "https:") issues.errors.push(`${path}.url: expected an https:// address`);
    social.url = url;
  }
  return social;
}

function readCopy(value: unknown, path: string, issues: Issues): AmbassadorCopy {
  const fields =
    readRecord(
      value,
      path,
      {
        required: [
          "metaTitle",
          "metaDescription",
          "role",
          "lead",
          "statement",
          "aboutBody",
          "methodTitle",
          "method",
          "contactTitle",
          "contactBody",
        ],
      },
      issues,
    ) ?? {};

  const method = readList(fields.method, `${path}.method`, issues, (item, itemPath) => {
    const step = readRecord(item, itemPath, { required: ["title", "body"] }, issues) ?? {};
    return { title: readText(step.title, `${itemPath}.title`, issues), body: readText(step.body, `${itemPath}.body`, issues) };
  });
  if (method.length > ambassadorLimits.methodSteps) issues.errors.push(`${path}.method: at most ${ambassadorLimits.methodSteps} steps`);

  const metaTitle = readText(fields.metaTitle, `${path}.metaTitle`, issues);
  if (foreignTitleSeparator.test(metaTitle)) {
    issues.errors.push(`${path}.metaTitle: separate the title's parts with " | ", not "-", "–", "—" or "·"`);
  }

  return {
    metaTitle,
    metaDescription: readText(fields.metaDescription, `${path}.metaDescription`, issues),
    role: readText(fields.role, `${path}.role`, issues),
    lead: readText(fields.lead, `${path}.lead`, issues),
    statement: readText(fields.statement, `${path}.statement`, issues),
    aboutBody: readTextList(fields.aboutBody, `${path}.aboutBody`, issues, { min: 1 }),
    methodTitle: readText(fields.methodTitle, `${path}.methodTitle`, issues, method.length > 0),
    method,
    contactTitle: readText(fields.contactTitle, `${path}.contactTitle`, issues),
    contactBody: readText(fields.contactBody, `${path}.contactBody`, issues),
  };
}

/** Checks untrusted profile data, typically a parsed JSON file, against the contract. */
export function validateAmbassadorProfile(input: unknown): AmbassadorValidation {
  const issues: Issues = { errors: [], pending: [] };
  const record = readRecord(
    input,
    "profile",
    { required: ["slug", "status", "identity", "socials", "content"] },
    issues,
  );
  if (!record) return { profile: null, ...issues };

  const slug = readText(record.slug, "slug", issues, false);
  if (!slugPattern.test(slug)) issues.errors.push("slug: use lowercase letters, numbers and single hyphens, without accents");

  const status = record.status as AmbassadorStatus;
  if (!ambassadorStatuses.includes(status)) issues.errors.push(`status: expected one of ${ambassadorStatuses.join(", ")}`);

  const identityRecord = readRecord(record.identity, "identity", { required: ["givenName", "familyName"] }, issues) ?? {};
  const identity = {
    givenName: readText(identityRecord.givenName, "identity.givenName", issues, false),
    familyName: readText(identityRecord.familyName, "identity.familyName", issues, false),
  };
  if (!identity.givenName.trim() || !identity.familyName.trim()) issues.errors.push("identity: both names are required");

  const socials = readList(record.socials, "socials", issues, (item, path) => readSocial(item, path, issues));

  const content = readLocalized(record.content, "content", issues, (item, path) => readCopy(item, path, issues));
  if (content) {
    checkParity(content, (copy) => copy.aboutBody, "content.*.aboutBody", issues);
    checkParity(content, (copy) => copy.method, "content.*.method", issues);
  }

  if (issues.errors.length > 0 || !content || socials.some((social) => !social)) {
    return { profile: null, ...issues };
  }

  const profile: AmbassadorProfile = {
    slug,
    status,
    identity,
    socials: socials as AmbassadorSocial[],
    content,
  };
  return { profile, ...issues };
}

/**
 * Returns the validated profile or throws with every problem listed. Pending copy is
 * tolerated only in `draft`, so an incomplete profile can never be promoted.
 */
export function parseAmbassadorProfile(input: unknown, source: string): AmbassadorProfile {
  const { profile, errors, pending } = validateAmbassadorProfile(input);
  const blocking =
    profile && profile.status !== "draft" ? pending.map((path) => `${path}: required before ${profile.status}`) : [];
  if (!profile || blocking.length > 0) {
    throw new Error(`Invalid ambassador profile ${source}:\n- ${[...errors, ...blocking].join("\n- ")}`);
  }
  return profile;
}
