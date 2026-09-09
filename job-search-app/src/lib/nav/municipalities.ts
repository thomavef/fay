/**
 * Kommuner med koordinater for administrasjonssenteret.
 *
 * NAV-feeden oppgir sted som kommune («RINGSAKER»), ikke som tettsted
 * («Brumunddal»). Uten denne oversettelsen kan ikke radiussøket plassere en
 * annonse på kartet, og stedsfilteret ville falt tilbake på navnematching –
 * som er nettopp feilen der «Hamar» treffer «Hamarøy».
 *
 * Innlandet er dekket fullstendig. Resten av landet har de største kommunene;
 * ukjente kommuner faller tilbake på fylket fra annonsedetaljene.
 */

export interface Municipality {
  county: string
  lat: number
  lon: number
}

export const MUNICIPALITIES: Record<string, Municipality> = {
  // --- Innlandet, komplett ---
  HAMAR: { county: 'Innlandet', lat: 60.7945, lon: 11.068 },
  RINGSAKER: { county: 'Innlandet', lat: 60.88, lon: 10.94 },
  STANGE: { county: 'Innlandet', lat: 60.69, lon: 11.185 },
  'LØTEN': { county: 'Innlandet', lat: 60.81, lon: 11.34 },
  ELVERUM: { county: 'Innlandet', lat: 60.8819, lon: 11.5623 },
  'GJØVIK': { county: 'Innlandet', lat: 60.7957, lon: 10.6915 },
  LILLEHAMMER: { county: 'Innlandet', lat: 61.1153, lon: 10.4662 },
  'ØSTRE TOTEN': { county: 'Innlandet', lat: 60.67, lon: 10.83 },
  'VESTRE TOTEN': { county: 'Innlandet', lat: 60.7256, lon: 10.6136 },
  GRAN: { county: 'Innlandet', lat: 60.39, lon: 10.59 },
  'NORD-ODAL': { county: 'Innlandet', lat: 60.38, lon: 11.54 },
  'SØR-ODAL': { county: 'Innlandet', lat: 60.25, lon: 11.68 },
  KONGSVINGER: { county: 'Innlandet', lat: 60.1904, lon: 11.9944 },
  EIDSKOG: { county: 'Innlandet', lat: 59.99, lon: 12.08 },
  GRUE: { county: 'Innlandet', lat: 60.45, lon: 12.02 },
  'ÅSNES': { county: 'Innlandet', lat: 60.61, lon: 12.01 },
  'VÅLER': { county: 'Innlandet', lat: 60.68, lon: 11.83 },
  TRYSIL: { county: 'Innlandet', lat: 61.31, lon: 12.27 },
  'ÅMOT': { county: 'Innlandet', lat: 61.1333, lon: 11.3667 },
  'STOR-ELVDAL': { county: 'Innlandet', lat: 61.57, lon: 11.04 },
  RENDALEN: { county: 'Innlandet', lat: 61.89, lon: 11.08 },
  ENGERDAL: { county: 'Innlandet', lat: 61.76, lon: 11.95 },
  TOLGA: { county: 'Innlandet', lat: 62.41, lon: 11.0 },
  TYNSET: { county: 'Innlandet', lat: 62.2775, lon: 10.7767 },
  ALVDAL: { county: 'Innlandet', lat: 62.11, lon: 10.63 },
  FOLLDAL: { county: 'Innlandet', lat: 62.13, lon: 10.0 },
  OS: { county: 'Innlandet', lat: 62.5, lon: 11.24 },
  DOVRE: { county: 'Innlandet', lat: 62.07, lon: 9.13 },
  LESJA: { county: 'Innlandet', lat: 62.12, lon: 8.86 },
  'SKJÅK': { county: 'Innlandet', lat: 61.88, lon: 8.36 },
  LOM: { county: 'Innlandet', lat: 61.84, lon: 8.57 },
  'VÅGÅ': { county: 'Innlandet', lat: 61.88, lon: 9.1 },
  'NORD-FRON': { county: 'Innlandet', lat: 61.6, lon: 9.75 },
  SEL: { county: 'Innlandet', lat: 61.7714, lon: 9.5386 },
  'SØR-FRON': { county: 'Innlandet', lat: 61.51, lon: 9.92 },
  RINGEBU: { county: 'Innlandet', lat: 61.53, lon: 10.14 },
  'ØYER': { county: 'Innlandet', lat: 61.27, lon: 10.4 },
  GAUSDAL: { county: 'Innlandet', lat: 61.22, lon: 10.24 },
  'SØNDRE LAND': { county: 'Innlandet', lat: 60.79, lon: 10.29 },
  'NORDRE LAND': { county: 'Innlandet', lat: 60.83, lon: 10.08 },
  'NORD-AURDAL': { county: 'Innlandet', lat: 60.9878, lon: 9.2308 },
  'SØR-AURDAL': { county: 'Innlandet', lat: 60.82, lon: 9.56 },
  ETNEDAL: { county: 'Innlandet', lat: 60.92, lon: 9.53 },
  'VESTRE SLIDRE': { county: 'Innlandet', lat: 61.09, lon: 8.98 },
  'ØYSTRE SLIDRE': { county: 'Innlandet', lat: 61.16, lon: 9.06 },
  VANG: { county: 'Innlandet', lat: 61.12, lon: 8.57 },

  // --- Større kommuner ellers i landet ---
  OSLO: { county: 'Oslo', lat: 59.9139, lon: 10.7522 },
  BERGEN: { county: 'Vestland', lat: 60.3913, lon: 5.3221 },
  TRONDHEIM: { county: 'Trøndelag', lat: 63.4305, lon: 10.3951 },
  STAVANGER: { county: 'Rogaland', lat: 58.97, lon: 5.7331 },
  SANDNES: { county: 'Rogaland', lat: 58.8524, lon: 5.7352 },
  HAUGESUND: { county: 'Rogaland', lat: 59.4136, lon: 5.268 },
  'BÆRUM': { county: 'Akershus', lat: 59.8939, lon: 10.5464 },
  ASKER: { county: 'Akershus', lat: 59.8331, lon: 10.4344 },
  'LILLESTRØM': { county: 'Akershus', lat: 59.9558, lon: 11.0494 },
  ULLENSAKER: { county: 'Akershus', lat: 60.1403, lon: 11.1751 },
  EIDSVOLL: { county: 'Akershus', lat: 60.3306, lon: 11.2606 },
  NORDRE_FOLLO: { county: 'Akershus', lat: 59.7717, lon: 10.8353 },
  DRAMMEN: { county: 'Buskerud', lat: 59.7439, lon: 10.2045 },
  KONGSBERG: { county: 'Buskerud', lat: 59.6686, lon: 9.6503 },
  RINGERIKE: { county: 'Buskerud', lat: 60.1683, lon: 10.2578 },
  FREDRIKSTAD: { county: 'Østfold', lat: 59.2181, lon: 10.9298 },
  SARPSBORG: { county: 'Østfold', lat: 59.2839, lon: 11.1096 },
  MOSS: { county: 'Østfold', lat: 59.434, lon: 10.6577 },
  HALDEN: { county: 'Østfold', lat: 59.1294, lon: 11.3875 },
  'TØNSBERG': { county: 'Vestfold', lat: 59.2674, lon: 10.4076 },
  SANDEFJORD: { county: 'Vestfold', lat: 59.1313, lon: 10.2166 },
  LARVIK: { county: 'Vestfold', lat: 59.0533, lon: 10.0294 },
  SKIEN: { county: 'Telemark', lat: 59.2096, lon: 9.609 },
  PORSGRUNN: { county: 'Telemark', lat: 59.1408, lon: 9.6561 },
  KRISTIANSAND: { county: 'Agder', lat: 58.1467, lon: 7.9956 },
  ARENDAL: { county: 'Agder', lat: 58.4616, lon: 8.7724 },
  'ÅLESUND': { county: 'Møre og Romsdal', lat: 62.4722, lon: 6.1549 },
  MOLDE: { county: 'Møre og Romsdal', lat: 62.7375, lon: 7.1591 },
  KRISTIANSUND: { county: 'Møre og Romsdal', lat: 63.1105, lon: 7.7281 },
  STEINKJER: { county: 'Trøndelag', lat: 64.0148, lon: 11.4954 },
  'BODØ': { county: 'Nordland', lat: 67.2804, lon: 14.4049 },
  RANA: { county: 'Nordland', lat: 66.3128, lon: 14.1428 },
  'TROMSØ': { county: 'Troms', lat: 69.6492, lon: 18.9553 },
  HARSTAD: { county: 'Troms', lat: 68.7986, lon: 16.5417 },
  ALTA: { county: 'Finnmark', lat: 69.9689, lon: 23.2717 },
}

/** Slår opp en kommune uavhengig av store/små bokstaver. */
export function lookupMunicipality(name: string | null | undefined): Municipality | null {
  if (!name) return null
  return MUNICIPALITIES[name.trim().toUpperCase()] ?? null
}

/** Kommunenavn skrevet som stedsnavn: «SØR-FRON» → «Sør-Fron». */
export function toTitleCase(name: string): string {
  return name
    .toLowerCase()
    .split(/([ -])/)
    .map(part => (part === ' ' || part === '-' ? part : part.charAt(0).toUpperCase() + part.slice(1)))
    .join('')
}
