import type { LocalizedContent } from "@/lib/content";

/** Tells a screen reader that the link opens a new tab, as the arrow beside it shows. */
export function NewTabHint({ copy }: { copy: LocalizedContent }) {
  return <span className="sr-only"> {copy.opensInNewTab}</span>;
}
