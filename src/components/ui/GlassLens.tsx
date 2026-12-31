"use client";

import { useEffect, useId, useRef, useState } from "react";
import { glassMap } from "@/lib/glass-map";

/** How far the edge bends what is behind it, in pixels. */
const BEND = 56;

type Size = { width: number; height: number; radius: number };

/**
 * Makes its parent (a `.glass`, styles/glass.css) bend the page at its edges, like a lens: an SVG
 * filter fitted to its size, used by the parent's `backdrop-filter`. Only Chromium can do that;
 * other browsers, and the page before it loads, have the plain frosted glass.
 */
export function GlassLens() {
  const ref = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState<Size>();
  const id = `lens-${useId().replace(/\W/g, "")}`;

  useEffect(() => {
    const host = ref.current?.parentElement;
    if (!host || !("userAgentData" in navigator)) return;
    const observer = new ResizeObserver(() => {
      const { offsetWidth: width, offsetHeight: height } = host;
      // Hidden: the dock from md up, the top bar below it.
      if (width === 0 || height === 0) return;
      setSize({ width, height, radius: Math.min(Number.parseFloat(getComputedStyle(host).borderRadius) || 0, height / 2) });
    });
    observer.observe(host, { box: "border-box" });
    return () => observer.disconnect();
  }, []);

  // After the filter is in the page: pointing at a missing one would leave no glass at all.
  useEffect(() => {
    const host = ref.current?.parentElement;
    if (!host || !size) return;
    host.style.setProperty("--lens", `url(#${id})`);
    host.setAttribute("data-lens", "");
  }, [id, size]);

  return (
    <svg ref={ref} aria-hidden="true" className="pointer-events-none absolute size-0">
      {size && (
        <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feImage href={glassMap(size.width, size.height, size.radius)} x="0" y="0" width={size.width} height={size.height} result="map" />
          <feDisplacementMap in="SourceGraphic" in2="map" scale={-BEND} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      )}
    </svg>
  );
}
