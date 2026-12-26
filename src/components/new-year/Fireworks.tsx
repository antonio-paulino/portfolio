"use client";

import { usePathname } from "next/navigation";
import { useState, type CSSProperties } from "react";
import { splitLocale } from "@/i18n/locales";
import { dayShow, midnightShow, phoneTop, sparkPaths } from "./show";
import { useNewYear } from "./useNewYear";

/**
 * New Year fireworks in thin lines, behind the page like the snow (styles/new-year.css):
 * on the home page, once a visit, through 1 January, and a longer show for whoever has any
 * page open at midnight. Decorative; none with reduced motion.
 */
export function Fireworks({ timeZone }: { timeZone: string }) {
  const newYear = useNewYear(timeZone);
  const { path } = splitLocale(usePathname());
  const [sawCountdown, setSawCountdown] = useState(false);
  const [done, setDone] = useState(false);

  if (newYear && newYear.seconds > 0 && !sawCountdown) setSawCountdown(true);
  if (!newYear || newYear.seconds > 0 || done || !(sawCountdown || path === "/")) return null;

  const show = sawCountdown ? midnightShow : dayShow;
  return (
    <div aria-hidden="true" className="fireworks">
      {show.map(({ kind, left, top, size, at }, i) => (
        <svg
          key={at}
          viewBox="-100 -100 200 200"
          data-kind={kind}
          style={{ left: `${left}%`, "--top": `${top}%`, "--phone-top": `${phoneTop(top)}%`, "--size": `${size}vmin`, "--at": `${at}s` } as CSSProperties}
          // The sparks' own animations bubble too: only the last firework's fade ends the show.
          onAnimationEnd={i === show.length - 1 ? (event) => event.target === event.currentTarget && setDone(true) : undefined}
        >
          <path className="firework-trail" pathLength="1" d="M0 320V0" />
          {sparkPaths[kind].map((d) => (
            <path key={d} className="firework-spark" pathLength="1" d={d} />
          ))}
        </svg>
      ))}
    </div>
  );
}
