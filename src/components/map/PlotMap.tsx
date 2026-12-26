import { active, dot, label } from "@/components/diagrams/strokes";
import { coastline, graticule, plotPoints, plotSize, type PlotPoint } from "@/lib/plot-map";
import { cn } from "@/lib/utils";
import { PlotRoute } from "./PlotRoute";
import type { MapRoute } from "./RoutePicker";

type PlotMapProps = {
  points: readonly PlotPoint[];
  /** Drawn hidden; `PlaceMap` shows one at a time and zooms to it (`map-route.ts`, styles/map.css). */
  routes?: readonly MapRoute[];
};

/**
 * The places as dots at their real coordinates, over Europe's coastline and a 5° grid: what the
 * map panel shows before MapLibre is loaded. Drawn on the server, with the map's own marks (a
 * dot that grows with the visits, a ring for none). Decorative: the page lists every place.
 * Under lg the names would be too small to read, so only the dots stay (a picked route names
 * its stops at every size); on mobile it is drawn larger.
 */
export function PlotMap({ points, routes = [] }: PlotMapProps) {
  const dots = plotPoints(points);
  const dotById = new Map(dots.map((entry) => [entry.id, entry]));
  return (
    <svg
      viewBox={`0 0 ${plotSize.width} ${plotSize.height}`}
      aria-hidden="true"
      data-plot=""
      className="plot block h-auto w-full max-md:-ml-[35%] max-md:w-[170%] max-md:max-w-none"
    >
      <g className="plot-view">
        <path d={graticule()} className="fill-none stroke-line/55 [vector-effect:non-scaling-stroke]" />
        <path d={coastline()} strokeLinejoin="round" className="plot-coast fill-none stroke-line-strong/80 [vector-effect:non-scaling-stroke]" />
        {dots.map(({ id, name, x, y, r, visited, label: text }) => (
          <g key={id} transform={`translate(${x} ${y})`}>
            <g className="plot-mark">
              <circle r={r} className={cn("plot-place max-md:scale-150", visited ? dot : active)} />
              {text && (
                <text x={text.x} y={text.y} textAnchor={text.anchor} fontSize="11" className={cn(label, "plot-name stroke-canvas stroke-4 [paint-order:stroke] max-lg:hidden")}>
                  {name}
                </text>
              )}
            </g>
          </g>
        ))}
        {routes.map((route) => (
          // Ids are checked at build time, so every stop has its dot.
          <PlotRoute key={route.id} route={route} stops={route.places.flatMap(({ id }) => dotById.get(id) ?? [])} />
        ))}
      </g>
    </svg>
  );
}
