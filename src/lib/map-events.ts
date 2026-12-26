/** Bridge between point names (list, match log) and the map, like `command-events.ts`. */
export const SHOW_PLACE = "place-map:show";

export type ShowPlaceEvent = CustomEvent<{ id: string }>;

export function showOnMap(id: string) {
  window.dispatchEvent(new CustomEvent(SHOW_PLACE, { detail: { id } }));
}

export const SHOW_ROUTE = "place-map:route";

export type ShowRouteEvent = CustomEvent<{ id: string }>;

/** Draws a trip's route on the map (its `MapRoute` id). */
export function showRoute(id: string) {
  window.dispatchEvent(new CustomEvent(SHOW_ROUTE, { detail: { id } }));
}
