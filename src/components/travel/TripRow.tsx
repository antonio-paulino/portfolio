import { ShowOnMap } from "@/components/map/ShowOnMap";
import { ShowRoute } from "@/components/map/ShowRoute";
import { format, type Dictionary, type Locale } from "@/i18n";
import { localize } from "@/lib/profile";
import { hasRoute, tripId, type Place, type Trip } from "@/lib/travel";
import { cn, periodInYear } from "@/lib/utils";

type TripRowProps = {
  trip: Trip;
  places: readonly Place[];
  countryName: (code: string) => string;
  locale: Locale;
  map: Dictionary["map"];
};

/** One trip under its year: the months, an optional title, the places as map buttons, their countries, the note, and its route on the map. */
export function TripRow({ trip, places, countryName, locale, map }: TripRowProps) {
  const period = periodInYear(trip.start, trip.end, trip.precision, locale);
  const countries = [...new Set(places.map((place) => place.country))].map(countryName).join(" · ");

  return (
    <li className="grid gap-1 md:grid-cols-[9.5rem_minmax(0,1fr)] md:items-baseline md:gap-8">
      {/* Empty when only the year is known: the heading says it. */}
      <p className={cn("font-mono text-xs text-ink-secondary", !period && "max-md:hidden")}>
        {period && <time dateTime={trip.start.slice(0, trip.precision === "year" ? 4 : 7)}>{period}</time>}
      </p>
      <div>
        {trip.title && <h4 className="mb-1 font-medium text-ink-primary">{localize(trip.title, locale)}</h4>}
        <p className={cn("leading-relaxed text-pretty text-ink-primary", trip.title ? "text-row" : "text-lg")}>
          {places.map((place, index) => (
            <span key={`${place.id}-${index}`}>
              {index > 0 && ", "}
              <ShowOnMap id={place.id} label={format(map.showPlace, { place: place.name })}>
                {place.name}
              </ShowOnMap>
            </span>
          ))}
        </p>
        <p className="mt-0.5 font-mono text-xs text-ink-secondary">{countries}</p>
        {trip.note && <p className="mt-2 max-w-144 text-row text-pretty text-ink-secondary">{localize(trip.note, locale)}</p>}
        {hasRoute(trip) && (
          <ShowRoute
            id={tripId(trip)}
            label={map.routes.show}
            name={`${map.routes.show}: ${places.map(({ name }) => name).join(", ")}`}
          />
        )}
      </div>
    </li>
  );
}
