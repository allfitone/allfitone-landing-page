/**
 * Creates a draft ambassador profile from an intake file. It validates the data with the
 * rules the site applies at build time, writes the profile and registers it. Nothing is
 * written when there is an error, and an existing profile is never overwritten.
 *
 *   npm run ambassador:new -- path/to/intake.json
 *   npm run ambassador:new -- path/to/intake.json --dry-run
 *
 * The intake follows docs/ambassadors/intake.template.json.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import { validateAmbassadorProfile } from "../../src/lib/ambassadors/schema.ts";
import { dataDir, formatList, indexFile, profileFiles, renderIndex, rootDir } from "./shared.mts";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function stop(message: string): never {
  console.error(message);
  process.exit(1);
}

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const intakeArg = args.find((arg) => !arg.startsWith("--"));
if (!intakeArg) stop("Usage: npm run ambassador:new -- <intake.json> [--dry-run]");

let intake: unknown;
try {
  intake = JSON.parse(readFileSync(path.resolve(intakeArg), "utf8"));
} catch (error) {
  stop(`Cannot read ${intakeArg}: ${(error as Error).message}`);
}
if (!isRecord(intake)) stop("The intake must be a JSON object.");

const warnings = "status" in intake ? ["status is ignored: every new profile starts as draft"] : [];
const slug = typeof intake.slug === "string" ? intake.slug : "";
const { profile, errors, pending } = validateAmbassadorProfile({ ...intake, status: "draft" });
if (slug && existsSync(path.join(dataDir, `${slug}.json`))) {
  errors.push(`slug: src/data/ambassadors/${slug}.json already exists; edit that profile instead`);
}

process.stdout.write(formatList("Warnings:", warnings));
if (errors.length > 0 || !profile) {
  process.stdout.write(formatList("Errors (nothing was written):", errors));
  process.exit(1);
}
process.stdout.write(formatList("Pending (allowed in draft, required before review):", pending));

if (dryRun) {
  console.log(`Dry run: the intake for "${slug}" is valid. Nothing was written.`);
  process.exit(0);
}

const profileFile = path.join(dataDir, `${slug}.json`);
writeFileSync(profileFile, `${JSON.stringify(profile, null, 2)}\n`, { flag: "wx" });
writeFileSync(indexFile, renderIndex(profileFiles()));

console.log(`Created the draft ambassador "${slug}": ${path.relative(rootDir, profileFile)}

Next steps:
  1. Run \`npm run dev\` and open /es/ambassadors/${slug} and /en/ambassadors/${slug}. Drafts render only in development,
     and \`npm run build\` refuses to run until every profile is published.
  2. Review the copy and the Instagram link at 320 px, tablet, and desktop widths.
  3. Fill every pending field, then set "status" to "review". Set "published" only after explicit approval.
  4. Once published, run npm run ambassador:check -- --release, lint, typecheck, build, and test:e2e.`);
