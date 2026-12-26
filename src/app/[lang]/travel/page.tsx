import type { Metadata } from "next";
import { CountryCells, type CountryPlaces } from "@/components/travel/CountryCells";
import { TravelMap } from "@/components/travel/TravelMap";
import { TripLog } from "@/components/travel/TripLog";
import { Frame, FrameSection } from "@/components/ui/Frame";
import { PageHeader } from "@/components/ui/PageHeader";
import { format } from "@/i18n";
import { intlLocale } from "@/i18n/locales";
import { alternates, getI18n } from "@/i18n/server";
import { countOf } from "@/lib/plural";
import { getPlaces, getTrips, tripsByCountry, visitsByPlace } from "@/lib/travel";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, profile } = await getI18n();
  return {
    title: profile.travel.title,
    description: profile.travel.description,
    alternates: alternates(locale, "/travel"),
  };
}

/** A personal page outside the main nav (linked from /about and ⌘K): the map, the places by country, then the trips. */
export default async function TravelPage() {
  const { locale, dict, profile } = await getI18n();
  const { travel: t, map } = dict;
  const trips = getTrips();
  const places = getPlaces(locale);
  const visits = visitsByPlace(trips, places);

  const regions = new Intl.DisplayNames([intlLocale[locale]], { type: "region" });
  const countryName = (code: string) => regions.of(code) ?? code;
  // Most trips first, then by name in the page's language.
  const countries: CountryPlaces[] = tripsByCountry(trips, places)
    .map(({ country, count }) => ({
      code: country,
      name: countryName(country),
      trips: count,
      places: visits.filter(({ place }) => place.country === country),
    }))
    .sort((a, b) => b.trips - a.trips || a.name.localeCompare(b.name, locale));

  const placesNote = format(t.places.summary, {
    places: countOf(places.length, t.plural.place, locale),
    countries: countOf(countries.length, t.plural.country, locale),
  });
  const firstYear = trips.at(-1)?.start.slice(0, 4) ?? "";
  const tripsNote = format(t.trips.summary, { trips: countOf(trips.length, t.plural.trip, locale), year: firstYear });

  return (
    <Frame>
      <PageHeader title={profile.travel.title}>{profile.travel.intro}</PageHeader>
      {places.length > 0 && <TravelMap trips={trips} visits={visits} countryName={countryName} locale={locale} t={t} map={map} />}
      {places.length > 0 ? (
        <FrameSection id="places" title={t.places.heading} note={placesNote} wide>
          <CountryCells countries={countries} locale={locale} t={t} map={map} />
        </FrameSection>
      ) : (
        <FrameSection id="places" title={t.places.heading}>
          <p className="text-ink-secondary">{t.places.empty}</p>
        </FrameSection>
      )}
      {trips.length > 0 ? (
        <FrameSection id="trips" title={t.trips.heading} note={tripsNote} wide>
          <TripLog trips={trips} places={places} countryName={countryName} locale={locale} map={map} />
        </FrameSection>
      ) : (
        <FrameSection id="trips" title={t.trips.heading}>
          <p className="text-ink-secondary">{t.trips.empty}</p>
        </FrameSection>
      )}
    </Frame>
  );
}
