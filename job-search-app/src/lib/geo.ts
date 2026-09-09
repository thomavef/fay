/**
 * Geografi for jobbsøket.
 *
 * Tidligere var «radius» bare et nedtrekksfelt uten effekt – stedsfilteret
 * gjorde en ren tekstsammenligning på bynavn. Her ligger faktiske koordinater,
 * så et søk på «50 km fra Hamar» også finner stillinger i Stange, Brumunddal
 * og Elverum, og et regionsøk finner alt i hele Innlandet.
 */

import { normalize } from './search'

export interface Coordinates {
  lat: number
  lon: number
}

/** Koordinater for stedene i søket, med vekt på Innlandet. */
export const PLACES: Record<string, Coordinates> = {
  // Innlandet
  Hamar: { lat: 60.7945, lon: 11.068 },
  Stange: { lat: 60.69, lon: 11.185 },
  Brumunddal: { lat: 60.88, lon: 10.94 },
  Moelv: { lat: 60.93, lon: 10.7 },
  Løten: { lat: 60.81, lon: 11.34 },
  Elverum: { lat: 60.8819, lon: 11.5623 },
  Gjøvik: { lat: 60.7957, lon: 10.6915 },
  Lillehammer: { lat: 61.1153, lon: 10.4662 },
  Raufoss: { lat: 60.7256, lon: 10.6136 },
  Rena: { lat: 61.1333, lon: 11.3667 },
  Kongsvinger: { lat: 60.1904, lon: 11.9944 },
  Tynset: { lat: 62.2775, lon: 10.7767 },
  Fagernes: { lat: 60.9878, lon: 9.2308 },
  Otta: { lat: 61.7714, lon: 9.5386 },

  // Oslo og Akershus
  Oslo: { lat: 59.9139, lon: 10.7522 },
  Lillestrøm: { lat: 59.9558, lon: 11.0494 },
  Jessheim: { lat: 60.1403, lon: 11.1751 },
  Eidsvoll: { lat: 60.3306, lon: 11.2606 },
  Bærum: { lat: 59.8939, lon: 10.5464 },
  Asker: { lat: 59.8331, lon: 10.4344 },

  // Resten av landet
  Drammen: { lat: 59.7439, lon: 10.2045 },
  Kongsberg: { lat: 59.6686, lon: 9.6503 },
  Hønefoss: { lat: 60.1683, lon: 10.2578 },
  Fredrikstad: { lat: 59.2181, lon: 10.9298 },
  Sarpsborg: { lat: 59.2839, lon: 11.1096 },
  Moss: { lat: 59.434, lon: 10.6577 },
  Halden: { lat: 59.1294, lon: 11.3875 },
  Tønsberg: { lat: 59.2674, lon: 10.4076 },
  Sandefjord: { lat: 59.1313, lon: 10.2166 },
  Larvik: { lat: 59.0533, lon: 10.0294 },
  Skien: { lat: 59.2096, lon: 9.609 },
  Porsgrunn: { lat: 59.1408, lon: 9.6561 },
  Kristiansand: { lat: 58.1467, lon: 7.9956 },
  Arendal: { lat: 58.4616, lon: 8.7724 },
  Stavanger: { lat: 58.97, lon: 5.7331 },
  Sandnes: { lat: 58.8524, lon: 5.7352 },
  Haugesund: { lat: 59.4136, lon: 5.268 },
  Bergen: { lat: 60.3913, lon: 5.3221 },
  Ålesund: { lat: 62.4722, lon: 6.1549 },
  Molde: { lat: 62.7375, lon: 7.1591 },
  Trondheim: { lat: 63.4305, lon: 10.3951 },
  Steinkjer: { lat: 64.0148, lon: 11.4954 },
  Bodø: { lat: 67.2804, lon: 14.4049 },
  Tromsø: { lat: 69.6492, lon: 18.9553 },
  Alta: { lat: 69.9689, lon: 23.2717 },
}

/** Fylker/landsdeler og stedene som hører til, for søk i et helt område. */
export const REGIONS: Record<string, string[]> = {
  Innlandet: [
    'Hamar', 'Stange', 'Brumunddal', 'Moelv', 'Løten', 'Elverum', 'Gjøvik',
    'Lillehammer', 'Raufoss', 'Rena', 'Kongsvinger', 'Tynset', 'Fagernes', 'Otta',
  ],
  Oslo: ['Oslo'],
  Akershus: ['Lillestrøm', 'Jessheim', 'Eidsvoll', 'Bærum', 'Asker'],
  Østfold: ['Fredrikstad', 'Sarpsborg', 'Moss', 'Halden'],
  Buskerud: ['Drammen', 'Kongsberg', 'Hønefoss'],
  Vestfold: ['Tønsberg', 'Sandefjord', 'Larvik'],
  Telemark: ['Skien', 'Porsgrunn'],
  Agder: ['Kristiansand', 'Arendal'],
  Rogaland: ['Stavanger', 'Sandnes', 'Haugesund'],
  Vestland: ['Bergen'],
  'Møre og Romsdal': ['Ålesund', 'Molde'],
  Trøndelag: ['Trondheim', 'Steinkjer'],
  Nordland: ['Bodø'],
  'Troms og Finnmark': ['Tromsø', 'Alta'],
}

/** Slår opp koordinater tolerant for store/små bokstaver og æøå. */
export function getCoordinates(place: string): Coordinates | null {
  if (!place) return null
  const target = normalize(place)
  for (const [name, coords] of Object.entries(PLACES)) {
    if (normalize(name) === target) return coords
  }
  return null
}

/** Finner hvilken region et sted hører til. */
export function getRegionForPlace(place: string): string | null {
  const target = normalize(place)
  for (const [region, places] of Object.entries(REGIONS)) {
    if (places.some(p => normalize(p) === target)) return region
  }
  return null
}

/** Sant hvis navnet er en region og ikke et enkeltsted. */
export function isRegion(name: string): boolean {
  const target = normalize(name)
  return Object.keys(REGIONS).some(region => normalize(region) === target)
}

/** Avstand i kilometer mellom to punkter (haversine). */
export function distanceKm(from: Coordinates, to: Coordinates): number {
  const EARTH_RADIUS_KM = 6371
  const toRad = (deg: number) => (deg * Math.PI) / 180

  const dLat = toRad(to.lat - from.lat)
  const dLon = toRad(to.lon - from.lon)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(from.lat)) * Math.cos(toRad(to.lat)) * Math.sin(dLon / 2) ** 2

  return EARTH_RADIUS_KM * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

/**
 * Avstanden fra et søkested til en stilling, eller null når stedet ikke kan
 * plasseres på kartet. Brukes både til filtrering og til å vise «23 km unna».
 */
export function distanceToPlace(searchPlace: string, jobPlace: string): number | null {
  const from = getCoordinates(searchPlace)
  const to = getCoordinates(jobPlace)
  if (!from || !to) return null
  return Math.round(distanceKm(from, to))
}

/**
 * Avgjør om en stilling ligger innenfor søkeområdet.
 *
 * Håndterer tre tilfeller: hele landet, en hel region, eller et sted med
 * radius. Ukjente steder faller tilbake på navnesammenligning, slik at
 * filteret aldri skjuler alt bare fordi koordinater mangler.
 */
export function isWithinArea(jobPlace: string, searchPlace: string, radiusKm: number): boolean {
  if (!searchPlace || normalize(searchPlace) === normalize('Alle')) return true

  if (isRegion(searchPlace)) {
    const target = normalize(searchPlace)
    const placesInRegion = Object.entries(REGIONS).find(
      ([region]) => normalize(region) === target
    )?.[1]
    return placesInRegion?.some(p => normalize(p) === normalize(jobPlace)) ?? false
  }

  const distance = distanceToPlace(searchPlace, jobPlace)
  if (distance === null) {
    return normalize(jobPlace).includes(normalize(searchPlace))
  }
  return distance <= radiusKm
}

/** Alle steder og regioner, for nedtrekkslistene. */
export const ALL_PLACE_NAMES = Object.keys(PLACES).sort((a, b) => a.localeCompare(b, 'no'))
export const ALL_REGION_NAMES = Object.keys(REGIONS).sort((a, b) => a.localeCompare(b, 'no'))
