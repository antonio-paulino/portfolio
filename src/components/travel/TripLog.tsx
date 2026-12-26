import { frameBleed, frameGrid, frameInset, frameRowHeading } from "@/components/ui/frame-styles";
import type { Dictionary, Locale } from "@/i18n";
import { groupByYear, type Place, type Trip } from "@/lib/travel";
import { cn } from "@/lib/utils";
import { TripRow } from "./TripRow";

type TripLogProps = {
  trips: readonly Trip[];
  places: readonly Place[];
  /** Country names in the page's language, by ISO code. */
  countryName: (code: string) => string;
  locale: Locale;
  map: Dictionary["map"];
};

/** The trips, newest first: one full-width row per year, the year on the left and its trips on the right. */
export function TripLog({ trips, places, countryName, locale, map }: TripLogProps) {
  const placeById = new Map(places.map((place) => [place.id, place]));
  return (
    <div className={cn("mt-9", frameBleed)}>
      {groupByYear(trips).map(({ year, trips: items }) => (
        <section key={year} aria-labelledby={`year-${year}`} className={cn("border-t border-line py-7", frameGrid, frameInset)}>
          <h3 id={`year-${year}`} className={cn("tabular-nums", frameRowHeading)}>
            {year}
          </h3>
          <ol className="space-y-6">
            {items.map((trip) => (
              <TripRow
                key={`${trip.start}-${trip.places.join("-")}`}
                trip={trip}
                // Ids are checked at build time, so every one resolves.
                places={trip.places.flatMap((id) => placeById.get(id) ?? [])}
                countryName={countryName}
                locale={locale}
                map={map}
              />
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
