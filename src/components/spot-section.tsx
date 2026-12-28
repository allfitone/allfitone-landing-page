import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ProductLockup } from "@allfitone/react/brand";
import { useReducedMotion } from "motion/react";

import { RevealTitle } from "@/components/reveal-title";
import { SpotMark, type SpotState } from "@/components/spot-mark";
import type { LocalizedContent } from "@/lib/content";

/**
 * The Spot section: it introduces the assistant of Allfit One. It shows no product: the
 * two apps have their own sections below. One panel holds Spot's name, built like the
 * «NADA» of the ledger above it, and what it says on each side: to the person who trains
 * and to whoever guides her.
 *
 * The panel acts instead of entering. In view, Spot thinks and speaks in Allfit Space,
 * then thinks and speaks in Allfit Studio, and stays there. Server-rendered HTML and
 * reduced motion get the panel whole, with both sentences.
 */

/** Seconds before each step: a breath, Spot thinks, she reads, Spot thinks again. */
const beats = [0.5, 1.2, 1.7, 1.2] as const;
/** The last step: both sentences said. */
const done = beats.length;
/** The step in which each side's sentence is said; Spot thinks in the one before. */
const sides = [
  { product: "space", name: "Allfit Space", says: 2 },
  { product: "studio", name: "Allfit Studio", says: 4 },
] as const;

const stateAt = (step: number, says: number): SpotState => (step >= says ? "speaking" : step === says - 1 ? "thinking" : "rest");

export function SpotSection({ copy }: { copy: LocalizedContent }) {
  const panel = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [played, setPlayed] = useState<number>(done);
  const [started, setStarted] = useState(false);
  const step = reducedMotion ? done : played;

  // Below the screen the panel gets ready, and it starts once it can be read. From there
  // it always reaches its end, so whoever scrolls fast never finds a sentence missing.
  useEffect(() => {
    const element = panel.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (!entry.isIntersecting && entry.boundingClientRect.top > 0) {
          setStarted(false);
          setPlayed(0);
        } else if (entry.intersectionRatio >= 0.55 || entry.boundingClientRect.top < 0) {
          setStarted(true);
        }
      },
      { threshold: [0, 0.55] },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const beat = beats[played];
    if (!started || beat === undefined) return;
    const timer = setTimeout(() => setPlayed(played + 1), beat * 1000);
    return () => clearTimeout(timer);
  }, [started, played]);

  const thinking = sides.some(({ says }) => step === says - 1);

  return (
    <section id="spot" className="landing-shell landing-section">
      <div className="section-head">
        <RevealTitle className="landing-title">{copy.spotTitle}</RevealTitle>
        <p className="landing-lead">{copy.spotCopy}</p>
      </div>

      <div ref={panel} className="spot-panel landing-atmosphere">
        <div className="spot-intro">
          <p className="spot-role">{copy.spotRole}</p>
          <div className="spot-lockup">
            <SpotMark className="spot-lockup-mark" state={thinking ? "thinking" : step === 0 ? "rest" : "speaking"} />
            <p className="spot-name">Spot</p>
          </div>
        </div>

        <ul className="spot-sides">
          {sides.map(({ product, name, says }, index) => {
            const { audience, sentence } = copy.spotSides[index];
            const state = stateAt(step, says);
            return (
              <li key={product} className="spot-side" data-state={state}>
                <div className="spot-side-head">
                  <h3 aria-label={name}>
                    <ProductLockup product={product} surface="dark" className="spot-side-lockup" aria-hidden="true" />
                  </h3>
                  <span className="spot-disc">
                    <SpotMark className="spot-disc-mark" state={state} />
                  </span>
                </div>
                <p className="spot-audience">{audience}</p>
                <p className="spot-sentence">
                  {/* Word by word, as it is said. The spaces stay outside, so it is read as one sentence. */}
                  {sentence.split(" ").map((word, position) => (
                    <span key={position}>
                      <span className="spot-word" style={{ "--word": position } as CSSProperties}>
                        {word}
                      </span>{" "}
                    </span>
                  ))}
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
