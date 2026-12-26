"use client";

import { useEffect, useState, type ReactNode } from "react";

/** The drawings that have finished, for the rest of the visit (until a full page load). */
const drawn = new Set<string>();

type DrawOnceProps = {
  children: ReactNode;
  /** Names the drawing. */
  id?: string;
  /** How long it takes: by default the signature's 1.8s, with a margin. */
  ms?: number;
};

/**
 * Lets a draw-on animation inside it play once per visit. Next keeps visited pages in the
 * DOM, hidden, and CSS animations restart when they are shown again; `data-drawn` turns
 * them off (styles/signature.css). Leaving halfway doesn't count as drawn.
 */
export function DrawOnce({ children, id = "signature", ms = 2000 }: DrawOnceProps) {
  const [done, setDone] = useState(() => drawn.has(id));

  useEffect(() => {
    if (done) return;
    const timer = setTimeout(() => {
      drawn.add(id);
      setDone(true);
    }, ms);
    return () => clearTimeout(timer);
  }, [done, id, ms]);

  // `contents`: no box of its own, so the child stays a flex item of the hero.
  return (
    <div className="contents" data-drawn={done ? "" : undefined}>
      {children}
    </div>
  );
}
