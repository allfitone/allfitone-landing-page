import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, test } from "@playwright/test";

import { ambassadorReleaseBlockers } from "@/lib/ambassadors/release";
import { ambassadors, isAmbassadorVisible } from "@/lib/ambassadors/registry";
import { parseAmbassadorProfile, validateAmbassadorProfile, type AmbassadorProfile } from "@/lib/ambassadors/schema";

function williamProfile(): AmbassadorProfile {
  const profile = ambassadors.find(({ slug }) => slug === "william");
  if (!profile) throw new Error("The william profile is missing from the registry");
  return structuredClone(profile);
}

test.describe("profile contract", () => {
  test("accepts every registered profile", () => {
    for (const profile of ambassadors) {
      expect(validateAmbassadorProfile(profile).errors, profile.slug).toEqual([]);
    }
  });

  test("accepts the documented example, with nothing pending", () => {
    const example: unknown = JSON.parse(readFileSync("docs/ambassadors/intake.example.json", "utf8"));
    const { errors, pending } = validateAmbassadorProfile({ ...(example as object), status: "draft" });
    expect(errors).toEqual([]);
    expect(pending).toEqual([]);
  });

  const brokenProfiles: [string, (profile: AmbassadorProfile) => void, string][] = [
    ["a missing language", (profile) => { delete (profile.content as Partial<AmbassadorProfile["content"]>).en; }, "content.en: missing field"],
    ["an unknown field", (profile) => { (profile as unknown as Record<string, unknown>).plans = []; }, "profile.plans: unknown field"],
    ["an accented slug", (profile) => { profile.slug = "andrés"; }, "slug:"],
    ["a missing surname", (profile) => { profile.identity.familyName = " "; }, "identity: both names are required"],
    ["an Instagram user name with its @", (profile) => { profile.instagram = "@will.vergel"; }, "instagram: expected the user name alone"],
    ["an Instagram address", (profile) => { profile.instagram = "https://www.instagram.com/will.vergel/"; }, "instagram: expected the user name alone"],
    ["a title with another separator", (profile) => { profile.content.es.metaTitle = "William Vergel - Allfit One"; }, "content.es.metaTitle"],
  ];

  for (const [name, breakProfile, message] of brokenProfiles) {
    test(`rejects ${name}`, () => {
      const profile = williamProfile();
      breakProfile(profile);
      const { profile: parsed, errors } = validateAmbassadorProfile(profile);
      expect(parsed).toBeNull();
      expect(errors.join("\n")).toContain(message);
    });
  }

  test("lets a draft carry pending copy but blocks its promotion", () => {
    const draft = williamProfile();
    draft.status = "draft";
    draft.content.es.lead = "";
    expect(validateAmbassadorProfile(draft).pending).toEqual(["content.es.lead"]);
    expect(() => parseAmbassadorProfile(draft, "draft.json")).not.toThrow();

    draft.status = "review";
    expect(() => parseAmbassadorProfile(draft, "draft.json")).toThrow("content.es.lead: required before review");
  });

  test("shows unpublished profiles only in a local preview", () => {
    for (const status of ["draft", "review"] as const) {
      const profile = { ...williamProfile(), status };
      expect(isAmbassadorVisible(profile, false)).toBe(false);
      expect(isAmbassadorVisible(profile, true)).toBe(true);
    }
    expect(isAmbassadorVisible(williamProfile(), false)).toBe(true);
  });
});

test.describe("release guard", () => {
  const roots: string[] = [];

  /** Builds a throwaway project with one profile and the given public files. */
  function project(status: string, publicFiles: string[] = []) {
    const root = mkdtempSync(path.join(tmpdir(), "ambassador-release-"));
    roots.push(root);
    const dataDir = path.join(root, "src", "data", "ambassadors");
    mkdirSync(dataDir, { recursive: true });
    writeFileSync(path.join(dataDir, "ana.json"), JSON.stringify({ status }));
    for (const file of publicFiles) {
      const target = path.join(root, "public", ...file.split("/").filter(Boolean));
      mkdirSync(path.dirname(target), { recursive: true });
      writeFileSync(target, "");
    }
    return root;
  }

  test.afterAll(() => {
    for (const root of roots) rmSync(root, { recursive: true, force: true });
  });

  test("lets the repository as it stands ship", () => {
    expect(ambassadorReleaseBlockers(process.cwd())).toEqual([]);
  });

  test("ships published profiles", () => {
    expect(ambassadorReleaseBlockers(project("published"))).toEqual([]);
  });

  for (const status of ["draft", "review"]) {
    test(`refuses a ${status} profile`, () => {
      expect(ambassadorReleaseBlockers(project(status))).toEqual([
        `src/data/ambassadors/ana.json is "${status}"; only published profiles can be built for production`,
      ]);
    });
  }

  test("refuses a photo, which no ambassador page shows", () => {
    expect(ambassadorReleaseBlockers(project("published", ["/ambassadors/ana/hero.jpg"]))).toEqual([
      "public/ambassadors/ana/hero.jpg would be served by URL, and no ambassador page shows it",
    ]);
  });
});
