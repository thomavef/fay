/**
 * Klient mot NAVs stillingsfeed (pam-stilling-feed).
 *
 * Kjører kun på server. Tokenet må aldri havne i nettleseren, og feeden
 * tillater ikke kall fra andre domener – derfor går alt via API-ruten i
 * `src/app/api/jobs/route.ts`.
 *
 * Feeden er en strøm av alle annonser sortert etter endringstidspunkt, ikke
 * et søke-API. Den gir oss rådata; filtrering og rangering gjør vi selv med
 * søkemotoren i `src/lib/search.ts`.
 *
 * Dokumentasjon: https://navikt.github.io/pam-stilling-feed/
 */

import type { Job } from '@/types/job'
import { lookupMunicipality, toTitleCase, MUNICIPALITIES } from './municipalities'

const FEED_BASE = 'https://pam-stilling-feed.nav.no'
const PUBLIC_TOKEN_URL = `${FEED_BASE}/api/publicToken`

/** Hvor mange feed-sider vi går gjennom per synkronisering. */
const MAX_PAGES = 12
/** Hvor mange annonser vi henter fulle detaljer for. */
const MAX_DETAILS = 400
/** Hvor mange detaljkall som kjøres samtidig. */
const DETAIL_CONCURRENCY = 8

interface FeedSummary {
  uuid: string
  status: string
  title: string
  businessName: string
  municipal: string | null
}

/* ------------------------------------------------------------------ token */

let cachedToken: { value: string; fetchedAt: number } | null = null
const TOKEN_TTL_MS = 60 * 60 * 1000

/**
 * Henter tokenet. En privat nøkkel i NAV_API_TOKEN brukes hvis den finnes;
 * ellers hentes NAVs offentlige token, som er ment for utprøving og kan
 * byttes ut når som helst.
 */
export async function getToken(): Promise<string> {
  const configured = process.env.NAV_API_TOKEN?.trim()
  if (configured) return configured

  if (cachedToken && Date.now() - cachedToken.fetchedAt < TOKEN_TTL_MS) {
    return cachedToken.value
  }

  const response = await fetch(PUBLIC_TOKEN_URL)
  if (!response.ok) {
    throw new Error(`Kunne ikke hente token fra NAV (HTTP ${response.status})`)
  }

  // Svaret er en tekstlinje med JWT-en inni, ikke et rent token
  const body = await response.text()
  const match = body.match(/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/)
  if (!match) throw new Error('Fant ingen JWT i svaret fra NAV')

  cachedToken = { value: match[0], fetchedAt: Date.now() }
  return match[0]
}

/* ------------------------------------------------------------- hjelpere */

/** Gjør HTML fra annonsen om til lesbar tekst. */
export function htmlToText(html: string | null | undefined): string {
  if (!html) return ''
  return html
    .replace(/<\s*(br|\/p|\/li|\/h[1-6]|\/div)\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&(quot|#34);/gi, '"')
    .replace(/&(apos|#39);/gi, "'")
    // Numeriske entiteter – NAV-annonser bruker dem for æøå
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCharCode(parseInt(code, 16)))
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n\s*/g, '\n')
    .trim()
}

/**
 * Utleder hvilken portal annonsen opprinnelig kom fra.
 *
 * NAV-feeden samler annonser fra flere kilder, og `sourceurl` peker tilbake
 * til originalen. Det er derfor vi kan vise Finn og Jobbnorge som kilder selv
 * om vi bare snakker med NAV.
 */
export function deriveSource(sourceUrl: string | null | undefined): Job['source'] {
  const url = (sourceUrl ?? '').toLowerCase()
  if (url.includes('finn.no')) return 'finn'
  if (url.includes('jobbnorge')) return 'jobbnorge'
  if (url.includes('webcruiter')) return 'webcruiter'
  if (url.includes('linkedin')) return 'linkedin'
  if (!url) return 'nav'
  return 'other'
}

/** Oversetter NAVs stillingsomfang til vår type. */
function deriveEmploymentType(
  engagement: string | null | undefined,
  extent: string | null | undefined
): Job['employmentType'] {
  const e = (engagement ?? '').toLowerCase()
  if (e.includes('vikar') || e.includes('engasjement') || e.includes('midlertidig')) return 'contract'
  if (e.includes('lærling') || e.includes('trainee') || e.includes('praktik')) return 'internship'

  const x = (extent ?? '').toLowerCase()
  if (x.includes('deltid')) return 'part-time'
  if (x.includes('heltid')) return 'full-time'
  return undefined
}

/* ------------------------------------------------------------- mapping */

/** Gjør en annonse fra NAV om til vår `Job`. */
export function mapEntryToJob(entry: any): Job | null {
  const ad = entry?.ad_content
  if (!ad?.uuid || !ad?.title) return null

  const workLocation = ad.workLocations?.[0] ?? {}
  const municipalName = workLocation.municipal ?? entry?._feed_entry?.municipal ?? null
  const municipality = lookupMunicipality(municipalName)

  // Tettstedet er mer presist enn kommunen når det finnes
  const location = workLocation.city
    ? toTitleCase(workLocation.city)
    : municipalName
      ? toTitleCase(municipalName)
      : 'Ukjent sted'

  const region = workLocation.county
    ? toTitleCase(workLocation.county)
    : (municipality?.county ?? undefined)

  const categories = (ad.occupationCategories ?? [])
    .flatMap((c: any) => [c.level1, c.level2])
    .filter((c: unknown): c is string => typeof c === 'string' && c.length > 0)

  const keywords = (ad.categoryList ?? [])
    .map((c: any) => c.name)
    .filter((n: unknown): n is string => typeof n === 'string' && n.length > 0)
    .slice(0, 8)

  return {
    id: ad.uuid,
    title: ad.title,
    company: ad.employer?.name ?? 'Ukjent arbeidsgiver',
    location,
    region,
    description: htmlToText(ad.description).slice(0, 1200),
    url: ad.link ?? ad.applicationUrl ?? `https://arbeidsplassen.nav.no/stillinger/stilling/${ad.uuid}`,
    publishedDate: (ad.published ?? '').slice(0, 10),
    deadline: ad.applicationDue ? String(ad.applicationDue).slice(0, 10) : undefined,
    source: deriveSource(ad.sourceurl),
    categories: Array.from(new Set(categories)),
    employmentType: deriveEmploymentType(ad.engagementtype, ad.extent),
    sector: ad.sector ?? undefined,
    keywords,
  }
}

/* ---------------------------------------------------------------- feed */

async function authorizedFetch(path: string, token: string, headers: Record<string, string> = {}) {
  return fetch(path.startsWith('http') ? path : `${FEED_BASE}${path}`, {
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/json', ...headers },
  })
}

/**
 * Går gjennom feeden bakover i tid og samler sammendrag av aktive annonser.
 *
 * `municipalityFilter` sjekkes allerede her, mot sammendraget, slik at vi
 * bare bruker detaljkall på annonser som er geografisk relevante. Uten dette
 * ville en synkronisering krevd tusenvis av kall.
 */
async function collectSummaries(
  token: string,
  sinceDays: number,
  municipalityFilter: Set<string> | null
): Promise<FeedSummary[]> {
  const since = new Date(Date.now() - sinceDays * 24 * 60 * 60 * 1000).toUTCString()
  const collected: FeedSummary[] = []
  const seen = new Set<string>()

  let path: string | null = '/api/v1/feed'
  let pages = 0

  while (path && pages < MAX_PAGES && collected.length < MAX_DETAILS) {
    const response: Response = await authorizedFetch(
      path,
      token,
      pages === 0 ? { 'If-Modified-Since': since } : {}
    )

    if (response.status === 304) break
    if (!response.ok) throw new Error(`Feed-kall feilet (HTTP ${response.status})`)

    const page = await response.json()
    for (const item of page.items ?? []) {
      const summary = item._feed_entry
      if (!summary || summary.status !== 'ACTIVE') continue
      if (seen.has(summary.uuid)) continue

      const municipal = (summary.municipal ?? '').toUpperCase()
      if (municipalityFilter && !municipalityFilter.has(municipal)) continue

      seen.add(summary.uuid)
      collected.push({
        uuid: summary.uuid,
        status: summary.status,
        title: summary.title ?? '',
        businessName: summary.businessName ?? '',
        municipal: summary.municipal ?? null,
      })
    }

    path = page.next_url ?? null
    pages++
  }

  return collected.slice(0, MAX_DETAILS)
}

/** Henter fulle annonser for en liste uuid-er, med begrenset parallellitet. */
async function fetchDetails(token: string, summaries: FeedSummary[]): Promise<Job[]> {
  const jobs: Job[] = []
  let index = 0

  async function worker() {
    while (index < summaries.length) {
      const current = summaries[index++]
      try {
        const response = await authorizedFetch(`/api/v1/feedentry/${current.uuid}`, token)
        if (!response.ok) continue
        const job = mapEntryToJob(await response.json())
        if (job) jobs.push(job)
      } catch {
        // Én annonse som feiler skal ikke velte hele synkroniseringen
      }
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(DETAIL_CONCURRENCY, summaries.length) }, worker)
  )

  return jobs
}

/* --------------------------------------------------------------- cache */

interface CacheEntry {
  jobs: Job[]
  fetchedAt: number
}

const cache = new Map<string, CacheEntry>()
const CACHE_TTL_MS = 15 * 60 * 1000

export interface FetchOptions {
  /** Kommuner å begrense til. Utelates for hele landet. */
  municipalities?: string[]
  /** Hvor langt tilbake i feeden vi går. */
  sinceDays?: number
}

export interface FetchResult {
  jobs: Job[]
  fromCache: boolean
  fetchedAt: string
}

/** Alle kommuner i et fylke, brukt til områdesøk. */
export function municipalitiesInCounty(county: string): string[] {
  const target = county.toLowerCase()
  return Object.entries(MUNICIPALITIES)
    .filter(([, data]) => data.county.toLowerCase() === target)
    .map(([name]) => name)
}

/**
 * Henter stillinger fra NAV, med mellomlagring slik at hvert søk ikke utløser
 * en full synkronisering.
 */
export async function fetchJobsFromNav(options: FetchOptions = {}): Promise<FetchResult> {
  const { municipalities, sinceDays = 14 } = options
  const key = `${municipalities?.slice().sort().join(',') ?? 'ALLE'}|${sinceDays}`

  const cached = cache.get(key)
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    return {
      jobs: cached.jobs,
      fromCache: true,
      fetchedAt: new Date(cached.fetchedAt).toISOString(),
    }
  }

  const token = await getToken()
  const filter = municipalities?.length
    ? new Set(municipalities.map(m => m.toUpperCase()))
    : null

  const summaries = await collectSummaries(token, sinceDays, filter)
  const jobs = await fetchDetails(token, summaries)

  cache.set(key, { jobs, fetchedAt: Date.now() })
  return { jobs, fromCache: false, fetchedAt: new Date().toISOString() }
}

/** Tømmer mellomlageret. Brukes av testene. */
export function clearCache(): void {
  cache.clear()
}
