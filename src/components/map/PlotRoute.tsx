import type { CSSProperties } from "react";
import { active, dot, name as nameInk } from "@/components/diagrams/strokes";
import type { PlotDot } from "@/lib/plot-map";
import { plotRoute, type PlotView } from "@/lib/plot-route";
import { arrival, ROUTE_DELAY_MS, routeMs } from "@/lib/route-pace";
import { cn } from "@/lib/utils";
import type { MapRoute } from "./RoutePicker";

const viewOf = ({ k, x, y }: PlotView) => `${k} ${x} ${y}`;

/**
 * One trip on `PlotMap`, hidden until it is picked (`data-on`): the line, then each stop with
 * its name as the line gets there. Named for both sizes of the drawing, which zoom differently.
 */
export function PlotRoute({ route, stops }: { route: MapRoute; stops: readonly PlotDot[] }) {
  const wide = plotRoute(stops, "wide");
  const narrow = plotRoute(stops, "narrow");
  const line: CSSProperties = { animationDuration: `${routeMs(stops.length)}ms`, animationDelay: `${ROUTE_DELAY_MS}ms` };
  return (
    <g data-route={route.id} data-wide={viewOf(wide.view)} data-narrow={viewOf(narrow.view)} className="plot-route">
      <path d={`M${stops.map(({ x, y }) => `${x} ${y}`).join("L")}`} pathLength={1} strokeLinejoin="round" className={cn(active, "plot-line")} style={line} />
      {stops.map(({ x, y, r, name }, index) => (
        <g key={index} transform={`translate(${x} ${y})`}>
          <g className="plot-mark">
            <g className="plot-stop" style={{ animationDelay: arrival(route.places[index].at, stops.length) }}>
              <circle r={r} className={cn(dot, "stroke-canvas stroke-[1.5] max-md:scale-150")} />
              {[wide.labels[index], narrow.labels[index]].map(
                (label, size) =>
                  label && (
                    <text
                      key={size}
                      x={label.x}
                      y={label.y}
                      textAnchor={label.anchor}
                      className={cn(nameInk, "stroke-canvas stroke-4 [paint-order:stroke]", size === 0 ? "text-[11px] max-lg:hidden" : "text-[20px] md:text-[16px] lg:hidden")}
                    >
                      {name}
                    </text>
                  ),
              )}
            </g>
          </g>
        </g>
      ))}
    </g>
  );
}
