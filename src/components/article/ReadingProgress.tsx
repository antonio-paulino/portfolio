"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";

/**
 * 2px reading-progress bar fixed to the top of the viewport (reading pages only). A stiff
 * spring smooths the wheel's steps without lagging behind the scroll. `useSpring` ignores
 * `MotionConfig`, so with reduced motion the bar is bound to the scroll position directly.
 */
export function ReadingProgress() {
  const { scrollYProgress } = useScroll();
  const reduceMotion = useReducedMotion();
  const smoothed = useSpring(scrollYProgress, { stiffness: 260, damping: 40, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-60 h-0.5 origin-left bg-accent-interactive"
      style={{ scaleX: reduceMotion ? scrollYProgress : smoothed }}
    />
  );
}
