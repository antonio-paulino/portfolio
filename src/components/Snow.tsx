"use client";

import { useSyncExternalStore, type CSSProperties } from "react";
import { isSnowSeason, makeFlakes } from "@/lib/snow";

const flakes = makeFlakes(40);

const subscribe = () => () => {};
const inSeason = () => isSnowSeason(new Date());
const onServer = () => false;

/**
 * Snow falling behind the page over Christmas (`isSnowSeason()`). Decorative: under the text,
 * never in the way of a click, moved in CSS only (styles/snow.css) and gone with reduced
 * motion. The pages are prerendered, so the date is read in the browser.
 */
export function Snow() {
  const snowing = useSyncExternalStore(subscribe, inSeason, onServer);
  if (!snowing) return null;

  return (
    <div aria-hidden="true" className="snow">
      {flakes.map((flake) => (
        <svg
          key={flake.left}
          viewBox="-6 -6 12 12"
          data-soft={flake.kind === "soft" ? "" : undefined}
          style={
            {
              left: `${flake.left}%`,
              width: flake.size,
              height: flake.size,
              opacity: flake.opacity,
              "--swing": `${flake.swing}px`,
              animationDuration: `${flake.fall}s, ${flake.swingTime}s`,
              animationDelay: `-${flake.start}s, -${flake.start}s`,
            } as CSSProperties
          }
        >
          {flake.kind === "crystal" && (
            <path
              d="M0-5.5v11M-4.76-2.75 4.76 2.75M-4.76 2.75 4.76-2.75M-1.5-4.6 0-3.2l1.5-1.4M-1.5 4.6 0 3.2l1.5 1.4"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
          {flake.kind === "dot" && <circle r="6" fill="currentColor" />}
        </svg>
      ))}
    </div>
  );
}
