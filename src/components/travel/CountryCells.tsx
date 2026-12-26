import { ShowOnMap } from "@/components/map/ShowOnMap";
import { frameBleed, frameCellHeading } from "@/components/ui/frame-styles";
import { format, type Dictionary, type Locale } from "@/i18n";
import { countOf } from "@/lib/plural";
import type { PlaceVisits } from "@/lib/travel";
import { cn } from "@/lib/utils";

export type CountryPlaces = { code: string; name: string; trips: number; places: readonly PlaceVisits[] };

type CountryCellsProps = { countries: readonly CountryPlaces[]; locale: Locale; t: Dictionary["travel"]; map: Dictionary["map"] };

/** One column, two from md, three from lg, with a rule between the cells of a row. */
const cell =
  "border-t border-line px-6 pt-6 pb-7 md:max-lg:even:border-l md:max-lg:odd:pl-12 lg:not-nth-[3n+1]:border-l lg:nth-[3n+1]:pl-12 lg:nth-[3n]:pr-12";

/** A hairline cell per country: its trips, then its places (each opens on the map) with the years. */
export function CountryCells({ countries, locale, t, map }: CountryCellsProps) {
  return (
    <ul className={cn("mt-9 grid md:grid-cols-2 lg:grid-cols-3", frameBleed)}>
      {countries.map(({ code, name, trips, places }) => (
        <li key={code} className={cell}>
          <h3 className={frameCellHeading}>{name}</h3>
          <p className="mt-0.5 font-mono text-xs text-ink-secondary">
            {trips > 0 ? countOf(trips, t.plural.trip, locale) : t.places.visited}
          </p>
          <ul className="mt-3.5 space-y-1.5">
            {places.map(({ place, years }) => (
              <li key={place.id} className="flex items-baseline justify-between gap-4 text-row">
                <ShowOnMap id={place.id} label={format(map.showPlace, { place: place.name })}>
                  {place.name}
                </ShowOnMap>
                <span className="text-right font-mono text-xs text-ink-secondary tabular-nums">
                  {/* A country with no trips already says "visited" for all of its places. */}
                  {years.length > 0 ? years.join(", ") : trips > 0 && t.places.visited}
                </span>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}
