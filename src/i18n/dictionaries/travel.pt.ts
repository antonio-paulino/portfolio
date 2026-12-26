import type { travel as en } from "./travel.en";

export const travel: typeof en = {
  places: {
    heading: "Lugares",
    summary: "{places} em {countries}",
    empty: "Ainda não há lugares registados.",
    visited: "Visitado",
  },
  mapLabel: "Mapa dos lugares por onde viajei",
  trips: {
    heading: "Diário",
    empty: "Ainda não há viagens registadas.",
    summary: "{trips} desde {year}",
  },
  plural: {
    trip: { one: "viagem", other: "viagens" },
    place: { one: "lugar", other: "lugares" },
    country: { one: "país", other: "países" },
  },
};
