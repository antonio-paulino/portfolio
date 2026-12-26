import type { ExpressionSpecification, GeoJSONSource, Map as MapLibreMap, MapLayerMouseEvent } from "maplibre-gl";
import { fonts, namesFrom, type Palette } from "./map-style";

/** A point as the map needs it: the text is prepared on the server, in the page's language. */
export type MapPoint = {
  id: string;
  name: string;
  /** "Lisboa, Portugal". */
  place: string;
  /** "2 trips · since 2019" or "Visited". */
  status: string;
  /** An optional last line in the popup ("Latest: …"). */
  last?: string;
  /** Visits (trips): above 0 a filled dot that grows with it, 0 a ring. */
  count: number;
  lon: number;
  lat: number;
};

/** The `Popup` class, passed in from the lazily imported module. */
type Popup = typeof import("maplibre-gl").Popup;

const markers = ["place-filled", "place-ring"];

/**
 * Points as one clustered GeoJSON source: blue clusters with a count while zoomed out,
 * then a filled blue dot (sized by `count`) or, for a count of 0, a blue ring.
 * Clusters zoom in on click; a point opens a small popup. Returns `focus(id)`.
 */
export function addPoints(map: MapLibreMap, Popup: Popup, points: readonly MapPoint[], p: Palette) {
  map.addSource("places", {
    type: "geojson",
    cluster: true,
    clusterRadius: 36,
    clusterMaxZoom: 11,
    data: {
      type: "FeatureCollection",
      features: points.map(({ lon, lat, ...properties }) => ({
        type: "Feature",
        geometry: { type: "Point", coordinates: [lon, lat] },
        properties,
      })),
    },
  });

  const single: ExpressionSpecification = ["!", ["has", "point_count"]];
  const stroke = { "circle-stroke-color": p.canvas, "circle-stroke-width": 1.5 };
  map.addLayer({
    id: "place-clusters",
    type: "circle",
    source: "places",
    filter: ["has", "point_count"],
    paint: {
      "circle-color": p.accent,
      "circle-opacity": 0.9,
      "circle-radius": ["step", ["get", "point_count"], 11, 5, 14, 15, 17],
      ...stroke,
    },
  });
  map.addLayer({
    id: "place-cluster-count",
    type: "symbol",
    source: "places",
    filter: ["has", "point_count"],
    layout: { "text-field": ["get", "point_count_abbreviated"], "text-font": fonts.bold, "text-size": 11 },
    paint: { "text-color": p.ink },
  });
  map.addLayer({
    id: "place-filled",
    type: "circle",
    source: "places",
    filter: ["all", single, [">", ["get", "count"], 0]],
    paint: {
      "circle-color": p.accent,
      "circle-radius": ["min", 12, ["+", 5, ["*", 1.5, ["sqrt", ["-", ["get", "count"], 1]]]]],
      ...stroke,
    },
  });
  map.addLayer({
    id: "place-ring",
    type: "circle",
    source: "places",
    filter: ["all", single, ["==", ["get", "count"], 0]],
    paint: { "circle-color": p.canvas, "circle-radius": 4.5, "circle-stroke-color": p.accent, "circle-stroke-width": 2 },
  });
  map.addLayer({
    id: "place-names",
    type: "symbol",
    source: "places",
    minzoom: namesFrom,
    filter: single,
    layout: {
      "text-field": ["get", "name"],
      "text-font": fonts.regular,
      "text-size": 12,
      "text-anchor": "top",
      "text-offset": [0, 1],
      "text-max-width": 10,
    },
    paint: { "text-color": p.ink, "text-halo-color": p.canvas, "text-halo-width": 1.5 },
  });

  map.on("click", "place-clusters", async (event: MapLayerMouseEvent) => {
    const feature = event.features?.[0];
    if (!feature || feature.geometry.type !== "Point") return;
    const source = map.getSource<GeoJSONSource>("places");
    const zoom = await source?.getClusterExpansionZoom(Number(feature.properties.cluster_id));
    map.easeTo({ center: feature.geometry.coordinates as [number, number], zoom });
  });

  let popup: InstanceType<Popup> | undefined;
  const open = (point: MapPoint) => {
    popup?.remove();
    popup = new Popup({ className: "place-popup", offset: 12, maxWidth: "260px" })
      .setLngLat([point.lon, point.lat])
      .setDOMContent(popupContent(point))
      .addTo(map);
  };

  for (const layer of markers) {
    map.on("click", layer, (event: MapLayerMouseEvent) => {
      const point = points.find(({ id }) => id === event.features?.[0]?.properties.id);
      if (point) open(point);
    });
  }

  for (const layer of ["place-clusters", ...markers]) {
    map.on("mouseenter", layer, () => (map.getCanvas().style.cursor = "pointer"));
    map.on("mouseleave", layer, () => (map.getCanvas().style.cursor = ""));
  }

  /** Flies to a place (zoomed in past its cluster) and opens its popup. */
  return function focus(id: string) {
    const point = points.find((entry) => entry.id === id);
    if (!point) return;
    // The popup is anchored to the place, so it can open now and travel with the map.
    map.flyTo({ center: [point.lon, point.lat], zoom: Math.max(map.getZoom(), 13), duration: 1200 });
    open(point);
  };
}

/** Built with text nodes only: names come from content, never parsed as HTML. */
function popupContent({ name, place, status, last }: MapPoint): HTMLElement {
  const root = document.createElement("div");
  const lines: [string, string][] = [
    [name, "place-popup-name"],
    [place, "place-popup-place"],
    [status, "place-popup-status"],
  ];
  if (last) lines.push([last, "place-popup-place"]);
  for (const [text, className] of lines) {
    const line = document.createElement("p");
    line.className = className;
    line.textContent = text;
    root.append(line);
  }
  return root;
}
