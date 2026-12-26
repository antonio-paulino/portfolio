import { Fragment } from "react";
import { frameGridWide, frameInset } from "@/components/ui/frame-styles";
import { TextToggle } from "@/components/ui/TextToggle";
import type { Dictionary } from "@/i18n";
import { arrival } from "@/lib/route-pace";
import { cn } from "@/lib/utils";

/** A trip through several points, in the order visited. `at` is how far along the line each one is (0–1). */
export type MapRoute = { id: string; label: string; places: readonly { id: string; name: string; at: number }[] };

type RoutePickerProps = {
  routes: readonly MapRoute[];
  active: MapRoute | undefined;
  /** Changes with every pick, to play the names again. */
  run: number;
  /** Off for the route that draws itself: nobody asked for it to be read out. */
  announce: boolean;
  onChange: (id: string | null) => void;
  t: Dictionary["map"]["routes"];
};

const names = (route: MapRoute) => route.places.map(({ name }) => name).join(" · ");

/** The strip under the map: one trip at a time draws its route, and its stops, written out below, light up as the line gets there. */
export function RoutePicker({ routes, active, run, announce, onChange, t }: RoutePickerProps) {
  return (
    <div className={cn(frameGridWide, frameInset, "items-baseline gap-y-2 py-5")}>
      <p id="map-routes" className="font-mono text-xs text-ink-secondary">
        {t.label}
      </p>
      <div>
        <div role="group" aria-labelledby="map-routes" className="flex flex-wrap gap-x-5 lg:-mt-1.5">
          <TextToggle label={t.all} selected={!active} onClick={() => onChange(null)} />
          {routes.map((route) => (
            <TextToggle
              key={route.id}
              label={route.label}
              name={`${route.label}: ${names(route)}`}
              selected={route.id === active?.id}
              onClick={() => onChange(route.id === active?.id ? null : route.id)}
            />
          ))}
        </div>
        {/* Two lines are kept on phones, so the page below doesn't move. */}
        <p aria-live={announce ? "polite" : "off"} className="mt-1.5 min-h-[2lh] text-row text-pretty text-ink-secondary md:min-h-[1lh]">
          {active
            ? active.places.map(({ name, at }, index) => (
                <Fragment key={`${run}-${index}`}>
                  {index > 0 && " · "}
                  <span className="route-name text-ink-primary" style={{ animationDelay: arrival(at, active.places.length) }}>
                    {name}
                  </span>
                </Fragment>
              ))
            : t.hint}
        </p>
      </div>
    </div>
  );
}
