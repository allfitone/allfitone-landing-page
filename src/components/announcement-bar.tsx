"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { IconButton } from "@allfitone/react/components/icon-button";
import { FoundationIcon } from "@allfitone/react/icons";

/**
 * The launch offer, above the navbar. It stays at the top of the screen as the reader
 * scrolls, and the reader can close it; closed, it stays away until the page loads again.
 *
 * Its height reaches the page as `--announcement-height`, so a section opened from a link
 * stops under it and not behind it.
 */
export function AnnouncementBar({ children, closeLabel }: { children: ReactNode; closeLabel: string }) {
  const bar = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(true);

  useEffect(() => {
    const element = bar.current;
    const page = element?.closest<HTMLElement>("[data-landing]");
    if (!element || !page) return;

    // A link from another page lands on its section before the bar has been measured, with the
    // section's title behind the navbar. While it is still where the browser left it, land again.
    const section = window.location.hash ? document.getElementById(window.location.hash.slice(1)) : null;
    const landed = section && Math.abs(section.getBoundingClientRect().top - parseFloat(getComputedStyle(section).scrollMarginTop)) < 2;

    const measure = () => page.style.setProperty("--announcement-height", `${element.offsetHeight}px`);
    measure();
    if (landed) section.scrollIntoView({ behavior: "instant" });
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => {
      observer.disconnect();
      page.style.setProperty("--announcement-height", "0px");
    };
  }, [open]);

  if (!open) return null;

  const close = () => {
    // The button leaves with the bar: hand the keyboard to the navbar under it.
    const next = bar.current?.closest("[data-landing]")?.querySelector<HTMLElement>(".site-nav a");
    setOpen(false);
    next?.focus({ preventScroll: true });
  };

  return (
    <div ref={bar} className="announcement">
      <div className="announcement-body">{children}</div>
      <IconButton variant="ghost" className="announcement-close" aria-label={closeLabel} onClick={close}>
        <FoundationIcon name="close" size="sm" decorative />
      </IconButton>
    </div>
  );
}
