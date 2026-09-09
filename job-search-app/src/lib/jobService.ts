import type { Job, SearchFilters, SearchMatch } from '@/types/job'
import { JOBS, SIMULATED_NEW_JOBS } from './jobData'
import { rankJobs, normalize } from './search'
import { isWithinArea, distanceToPlace } from './geo'

/**
 * Eksempeldata brukes når NAV ikke svarer, og av knappen som simulerer nye
 * utlysninger. Ekte stillinger hentes gjennom `/api/jobs`.
 */
let jobPool: Job[] = [...JOBS]

export function getAllJobs(): Job[] {
  return [...jobPool]
}

export function publishSimulatedJob(): Job | null {
  const next = SIMULATED_NEW_JOBS.find(job => !jobPool.some(existing => existing.id === job.id))
  if (!next) return null
  jobPool = [next, ...jobPool]
  return next
}

export function resetJobPool(): void {
  jobPool = [...JOBS]
}

/**
 * Kjører et søk mot en gitt liste stillinger.
 *
 * Ren funksjon uten nettverk, slik at både API-ruten, lagrede søk og testene
 * bruker nøyaktig samme logikk.
 */
export function matchJobs(jobs: Job[], filters: SearchFilters): SearchMatch[] {
  let candidates = jobs

  if (filters.location && normalize(filters.location) !== normalize('Alle')) {
    candidates = candidates.filter(job =>
      isWithinArea(job.location, filters.location, filters.radius)
    )
  }

  if (filters.categories.length > 0) {
    candidates = candidates.filter(job =>
      job.categories.some(category =>
        filters.categories.some(selected => normalize(category).includes(normalize(selected)))
      )
    )
  }

  if (filters.employmentType) {
    candidates = candidates.filter(job => job.employmentType === filters.employmentType)
  }

  let matches = rankJobs(candidates, filters.query)

  if (filters.includePartialMatches === false) {
    matches = matches.filter(match => !match.isPartial)
  }

  return matches.map(match => ({
    ...match,
    distanceKm: distanceToPlace(filters.location, match.job.location),
  }))
}

export interface SearchOutcome {
  matches: SearchMatch[]
  /** Hvor dataene kom fra, slik at grensesnittet kan si det tydelig. */
  dataSource: 'nav' | 'example'
  /** Satt når NAV ikke kunne nås. */
  warning?: string
  totalFetched?: number
}

function toQueryString(filters: SearchFilters): string {
  const params = new URLSearchParams({
    query: filters.query,
    location: filters.location,
    radius: String(filters.radius),
  })
  filters.categories.forEach(category => params.append('category', category))
  if (filters.employmentType) params.set('employmentType', filters.employmentType)
  return params.toString()
}

/**
 * Søker i ekte stillinger fra NAV.
 *
 * Faller tilbake på eksempeldata hvis kallet feiler, og sier tydelig fra om
 * det – et tomt resultat skal aldri kunne forveksles med «ingen treff».
 */
export async function searchJobs(filters: SearchFilters): Promise<SearchOutcome> {
  try {
    const response = await fetch(`/api/jobs?${toQueryString(filters)}`)
    const payload = await response.json()

    if (!response.ok || payload?.meta?.error) {
      throw new Error(payload?.meta?.error ?? `HTTP ${response.status}`)
    }

    return {
      matches: payload.matches ?? [],
      dataSource: 'nav',
      totalFetched: payload.meta?.totalFetched,
    }
  } catch (error) {
    return {
      matches: matchJobs(jobPool, filters),
      dataSource: 'example',
      warning:
        error instanceof Error
          ? `Kunne ikke hente stillinger fra NAV (${error.message}). Viser eksempeldata.`
          : 'Kunne ikke hente stillinger fra NAV. Viser eksempeldata.',
    }
  }
}

export async function getJobById(id: string): Promise<Job | null> {
  return jobPool.find(job => job.id === id) ?? null
}
