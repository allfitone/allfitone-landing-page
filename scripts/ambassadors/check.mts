/**
 * Validates every ambassador profile with the rules the site applies at build time, and
 * keeps the registry index in sync with the profile files.
 *
 *   npm run ambassador:check                validate; fails on any error
 *   npm run ambassador:check -- --write     also regenerate src/data/ambassadors/index.ts
 *   npm run ambassador:check -- --release   also fail on what would block a production build
 *
 * Production builds refuse unpublished profiles and any file under public/ambassadors/
 * (see src/lib/ambassadors/release.ts); without `--release` those are reported as warnings.
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import { ambassadorReleaseBlockers } from "../../src/lib/ambassadors/release.ts";
import { validateAmbassadorProfile } from "../../src/lib/ambassadors/schema.ts";
import { dataDir, formatList, indexFile, profileFiles, readIndex, renderIndex, rootDir } from "./shared.mts";

const write = process.argv.includes("--write");
const release = process.argv.includes("--release");
const errors: string[] = [];
const warnings: string[] = [];
const rows: string[] = [];

const files = profileFiles();

for (const file of files) {
  let input: unknown;
  try {
    input = JSON.parse(readFileSync(path.join(dataDir, file), "utf8"));
  } catch (error) {
    errors.push(`${file}: not valid JSON (${(error as Error).message})`);
    continue;
  }

  const { profile, errors: profileErrors, pending } = validateAmbassadorProfile(input);
  errors.push(...profileErrors.map((message) => `${file}: ${message}`));
  if (!profile) continue;

  if (file !== `${profile.slug}.json`) errors.push(`${file}: the slug "${profile.slug}" must match the file name`);
  if (profile.status === "draft") warnings.push(...pending.map((field) => `${file}: pending ${field}`));
  else errors.push(...pending.map((field) => `${file}: ${field} is required before ${profile.status}`));

  rows.push(`  ${profile.slug.padEnd(24)} ${profile.status.padEnd(10)} ${pending.length}`);
}

const blockers = ambassadorReleaseBlockers(rootDir).map((blocker) => `production build: ${blocker}`);
(release ? errors : warnings).push(...blockers);

const expectedIndex = renderIndex(files);
if (readIndex() !== expectedIndex) {
  if (write) {
    writeFileSync(indexFile, expectedIndex);
    console.log(`Updated ${path.relative(process.cwd(), indexFile)}.`);
  } else {
    errors.push("src/data/ambassadors/index.ts is out of date; run `npm run ambassador:check -- --write`");
  }
}

if (rows.length > 0) console.log(`  ${"slug".padEnd(24)} ${"status".padEnd(10)} pending\n${rows.join("\n")}\n`);
process.stdout.write(formatList("Warnings:", warnings));
process.stdout.write(formatList("Errors:", errors));

if (errors.length > 0) {
  process.exitCode = 1;
} else {
  console.log(`${files.length} ambassador profile${files.length === 1 ? "" : "s"} valid.`);
}
