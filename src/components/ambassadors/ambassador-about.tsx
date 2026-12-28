import type { CSSProperties } from "react";

import { RevealTitle } from "@/components/reveal-title";
import type { AmbassadorProfile } from "@/lib/ambassadors/schema";
import type { Language } from "@/lib/content";

/**
 * Who the ambassador is, on the homepage's light card, and how they work, on its dark one.
 * The method is a real sequence, so its steps are numbered; without steps its card is left out.
 */
export function AmbassadorAbout({ profile, language }: { profile: AmbassadorProfile; language: Language }) {
  const copy = profile.content[language];

  return (
    <div className="landing-shell landing-section product-sections">
      <section className="ambassador-card ambassador-about">
        <RevealTitle className="landing-title">{copy.statement}</RevealTitle>
        <div className="ambassador-about-body">
          {copy.aboutBody.map((paragraph) => (
            <p key={paragraph} className="landing-lead">{paragraph}</p>
          ))}
        </div>
      </section>

      {copy.method.length > 0 && (
        <section className="ambassador-card ambassador-method landing-atmosphere">
          <RevealTitle className="landing-title">{copy.methodTitle}</RevealTitle>
          <ol className="ambassador-steps" style={{ "--ambassador-steps": copy.method.length } as CSSProperties}>
            {copy.method.map((step, index) => (
              <li key={step.title} className="ambassador-step">
                <span className="ambassador-step-number" aria-hidden="true">{index + 1}</span>
                <div>
                  <h3 className="ambassador-step-title">{step.title}</h3>
                  <p className="ambassador-step-body">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
