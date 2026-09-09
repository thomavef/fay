export interface Job {
  id: string
  title: string
  company: string
  location: string
  /** Fylke/landsdel stedet hører til – gjør områdesøk mulig. */
  region?: string
  description: string
  url: string
  publishedDate: string
  deadline?: string
  /** Portalen annonsen opprinnelig ble lyst ut på. */
  source: 'finn' | 'nav' | 'jobbnorge' | 'webcruiter' | 'linkedin' | 'other'
  categories: string[]
  employmentType?: 'full-time' | 'part-time' | 'contract' | 'internship'
  sector?: string
  /** Teknologier, verktøy og fagord annonsen nevner. */
  keywords?: string[]
  /** Kompetansekrav og ønsket bakgrunn. */
  requirements?: string[]
}

export interface SearchFilters {
  query: string
  location: string
  radius: number
  categories: string[]
  employmentType?: string
  sector?: string
  /** Ta med delvise treff når søket ikke gir fulle treff. */
  includePartialMatches?: boolean
}

export interface JobCategory {
  id: string
  name: string
  subcategories?: string[]
}

/** En rangert stilling med begrunnelse for hvorfor den traff. */
export interface SearchMatch {
  job: Job
  score: number
  /** Feltene søkeordene traff i, f.eks. «beskrivelse», «kompetansekrav». */
  matchedFields: string[]
  /** Andel av søkeordene som ga treff (0–1). */
  coverage: number
  /** Sant når ikke alle søkeordene traff. */
  isPartial: boolean
  /** Avstand i km fra søkestedet, når begge steder er kjent. */
  distanceKm?: number | null
}

/** Et lagret søk som overvåkes for nye treff. */
export interface SavedSearch {
  id: string
  name: string
  filters: SearchFilters
  createdAt: string
  /** Siste gang søket ble sjekket for nye treff. */
  lastCheckedAt: string
  /** Stillinger brukeren allerede har sett, slik at bare nye varsles. */
  seenJobIds: string[]
  /** Om nye treff skal gi varsel. */
  notifyEnabled: boolean
}

/** Et nytt treff på et lagret søk, som ennå ikke er lest. */
export interface JobAlert {
  savedSearchId: string
  savedSearchName: string
  jobs: Job[]
  foundAt: string
}
