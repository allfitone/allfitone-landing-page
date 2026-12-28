"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion, useSpring, useTransform } from "motion/react";
import * as m from "motion/react-m";

/**
 * The hero's ground: the three lights the design draws and a fourth that roams between
 * them. The ground moves on its own: each light drifts along a slow path of its own
 * length, in CSS, so the four never repeat together.
 *
 * A mouse does not lead the lights, it disturbs them. Moving across the hero pushes the
 * ground the way the hand goes, harder the faster it moves and each light by its own
 * measure; when the hand stops, the push fades and the ground settles back into its drift.
 * Nothing sits under the pointer.
 *
 * Each light is two elements, the push on the outer one and the drift on the inner one, so
 * both are transforms and the hero is never painted again. Touch has no pointer to push
 * with. Static HTML still drifts; reduced motion keeps the ground as the design draws it.
 */

/** The ground gives way and comes back like something heavy, a little past its place. */
const settle = { stiffness: 40, damping: 12, mass: 1.2 } as const;
/** How much of a push carries from one pointer event to the next. */
const carry = 0.9;
/** A sweep across the hero at a brisk pace pushes as hard as it gets. */
const gain = 6;
/** The push ends this long after the pointer stops, in ms. */
const stillAfter = 140;

const clamp = (value: number) => Math.max(-1, Math.min(1, value));

export function HeroLights() {
  const ground = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  // How hard the pointer pushes the ground, from -1 to 1 on each axis; 0 still or away.
  const pushX = useSpring(0, settle);
  const pushY = useSpring(0, settle);

  // One push, four depths: every light goes the way of the hand, by its own share of its size.
  const nearX = useTransform(pushX, [-1, 1], ["-8%", "8%"]);
  const nearY = useTransform(pushY, [-1, 1], ["-7%", "7%"]);
  const farX = useTransform(pushX, [-1, 1], ["-5%", "5%"]);
  const farY = useTransform(pushY, [-1, 1], ["-4%", "4%"]);
  const lowX = useTransform(pushX, [-1, 1], ["-5%", "5%"]);
  const lowY = useTransform(pushY, [-1, 1], ["-5%", "5%"]);
  const roamX = useTransform(pushX, [-1, 1], ["-16%", "16%"]);
  const roamY = useTransform(pushY, [-1, 1], ["-14%", "14%"]);

  useEffect(() => {
    const element = ground.current;
    if (reducedMotion || !element) return;

    let last: { x: number; y: number } | null = null;
    let forceX = 0;
    let forceY = 0;
    let still = 0;
    const release = () => {
      forceX = 0;
      forceY = 0;
      pushX.set(0);
      pushY.set(0);
    };
    const away = () => {
      last = null;
      window.clearTimeout(still);
      release();
    };
    // The navbar floats over the hero, so the pointer is read from the window and placed
    // on the hero's box, not from the hero's own events.
    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const box = element.getBoundingClientRect();
      const x = event.clientX - box.left;
      const y = event.clientY - box.top;
      if (x < 0 || y < 0 || x > box.width || y > box.height) {
        if (last) away();
        return;
      }
      if (last) {
        forceX = clamp(forceX * carry + ((x - last.x) / box.width) * gain);
        forceY = clamp(forceY * carry + ((y - last.y) / box.height) * gain);
        pushX.set(forceX);
        pushY.set(forceY);
      }
      last = { x, y };
      window.clearTimeout(still);
      still = window.setTimeout(release, stillAfter);
    };

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("blur", away);
    document.documentElement.addEventListener("pointerleave", away);
    return () => {
      window.clearTimeout(still);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("blur", away);
      document.documentElement.removeEventListener("pointerleave", away);
    };
  }, [reducedMotion, pushX, pushY]);

  return (
    <div ref={ground} className="hero-lights" aria-hidden="true">
      <m.span className="hero-light hero-light-near" style={{ x: nearX, y: nearY }}><span /></m.span>
      <m.span className="hero-light hero-light-far" style={{ x: farX, y: farY }}><span /></m.span>
      <m.span className="hero-light hero-light-low" style={{ x: lowX, y: lowY }}><span /></m.span>
      <m.span className="hero-light hero-light-roam" style={{ x: roamX, y: roamY }}><span /></m.span>
    </div>
  );
}
