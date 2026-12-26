import type { MapPoint } from "@/components/map/map-points";
import { PlaceMap } from "@/components/map/PlaceMap";
import { PlotMap } from "@/components/map/PlotMap";
import type { MapRoute } from "@/components/map/RoutePicker";
import { format, type Dictionary, type Locale } from "@/i18n";
import { project } from "@/lib/plot-map";
import { countOf } from "@/lib/plural";
import { shares } from "@/lib/route-pace";
import { hasRoute, tripId, type PlaceVisits, type Trip } from "@/lib/travel";
import { formatPeriod } from "@/lib/utils";

type TravelMapProps = {
  /** Newest first. */
  trips: readonly Trip[];
  visits: readonly PlaceVisits[];
  /** Country names in the page's language, by ISO code. */
  countryName: (code: string) => string;
  locale: Locale;
  t: Dictionary["travel"];
  map: Dictionary["map"];
};

/** The trips through several places as routes, and the places as map points, with their popup text in the page's language: drawn first, interactive on demand. */
export function TravelMap({ trips, visits, countryName, locale, t, map }: TravelMapProps) {
  const points: MapPoint[] = visits.map(({ place, count, first }) => ({
    id: place.id,
    name: place.name,
    place: countryName(place.country),
    status: first
      ? format(count > 1 ? map.since : map.once, { visits: countOf(count, t.plural.trip, locale), year: first.start.slice(0, 4) })
      : t.places.visited,
    count,
    lon: place.lon,
    lat: place.lat,
  }));
  const placeOf = new Map(visits.map(({ place }) => [place.id, place]));
  const drawn = trips.filter(hasRoute);
  const routes: MapRoute[] = drawn.map((trip) => {
    const year = trip.start.slice(0, 4);
    const places = trip.places.flatMap((id) => placeOf.get(id) ?? []);
    const at = shares(places.map(({ lon, lat }) => project(lon, lat)));
    const alone = drawn.filter(({ start }) => start.startsWith(year)).length === 1;
    return {
      id: tripId(trip),
      // The year is enough, unless two trips share it.
      label: alone ? year : formatPeriod(trip.start, trip.end, trip.precision, locale),
      places: places.map(({ id, name }, index) => ({ id, name, at: at[index] })),
    };
  });
  return <PlaceMap points={points} plot={<PlotMap points={points} routes={routes} />} routes={routes} label={t.mapLabel} locale={locale} t={map} />;
}
