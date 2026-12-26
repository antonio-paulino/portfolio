"use client";

import { useEffect } from "react";

/**
 * Set after the first page has mounted. The template re-mounts on every
 * client-side navigation, so later pages read `true` and animate in (`.page-enter`,
 * styles/motion.css), while the very first load renders as is.
 */
let hasNavigated = false;

export default function Template({ children }: { children: React.ReactNode }) {
  const animate = hasNavigated;

  useEffect(() => {
    hasNavigated = true;
  }, []);

  return <div className={animate ? "page-enter" : undefined}>{children}</div>;
}
