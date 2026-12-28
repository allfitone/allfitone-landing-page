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

export type Localized<T> = Record<Language, T>;

export type AmbassadorCopy = {
  metaTitle: string;
  metaDescription: string;
  role: string;
  lead: string;
};

export type AmbassadorProfile = {
  slug: string;
  status: AmbassadorStatus;
  identity: { givenName: string; familyName: string };
  /** Instagram user name, without the @: the page's one action opens that profile. */
  instagram: string;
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
const instagramPattern = /^[a-z0-9._]{1,30}$/;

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

function readLocalized<T>(value: unknown, path: string, issues: Issues, read: (item: unknown, itemPath: string) => T): Localized<T> | null {
  const record = readRecord(value, path, { required: ambassadorLanguages }, issues);
  if (!record) return null;
  const entries = ambassadorLanguages.map((language) => [language, read(record[language], `${path}.${language}`)] as const);
  return Object.fromEntries(entries) as Localized<T>;
}

function readCopy(value: unknown, path: string, issues: Issues): AmbassadorCopy {
  const fields = readRecord(value, path, { required: ["metaTitle", "metaDescription", "role", "lead"] }, issues) ?? {};

  const metaTitle = readText(fields.metaTitle, `${path}.metaTitle`, issues);
  if (foreignTitleSeparator.test(metaTitle)) {
    issues.errors.push(`${path}.metaTitle: separate the title's parts with " | ", not "-", "–", "—" or "·"`);
  }

  return {
    metaTitle,
    metaDescription: readText(fields.metaDescription, `${path}.metaDescription`, issues),
    role: readText(fields.role, `${path}.role`, issues),
    lead: readText(fields.lead, `${path}.lead`, issues),
  };
}

/** Checks untrusted profile data, typically a parsed JSON file, against the contract. */
export function validateAmbassadorProfile(input: unknown): AmbassadorValidation {
  const issues: Issues = { errors: [], pending: [] };
  const record = readRecord(
    input,
    "profile",
    { required: ["slug", "status", "identity", "instagram", "content"] },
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

  const instagram = readText(record.instagram, "instagram", issues, false);
  if (!instagramPattern.test(instagram)) issues.errors.push("instagram: expected the user name alone, such as will.vergel");

  const content = readLocalized(record.content, "content", issues, (item, path) => readCopy(item, path, issues));

  if (issues.errors.length > 0 || !content) {
    return { profile: null, ...issues };
  }

  const profile: AmbassadorProfile = {
    slug,
    status,
    identity,
    instagram,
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
