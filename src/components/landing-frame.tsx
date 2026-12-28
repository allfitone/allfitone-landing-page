"use client";

import type { ReactNode } from "react";
import { LazyMotion } from "motion/react";

import { useLandingMotion } from "@/components/landing-motion";
import type { Language } from "@/lib/content";

const loadMotionFeatures = () => import("@/components/motion-features").then((features) => features.default);

/** The page root that gives a server-rendered page the homepage's ground and motion. */
export function LandingFrame({ language, children }: { language: Language; children: ReactNode }) {
  useLandingMotion(language);

  return (
    <LazyMotion features={loadMotionFeatures} strict>
      <main data-landing className="landing min-h-screen overflow-x-clip">
        {children}
      </main>
    </LazyMotion>
  );
}
