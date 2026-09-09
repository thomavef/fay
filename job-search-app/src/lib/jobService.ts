import type { Job, SearchFilters, SearchMatch } from '@/types/job'
import { JOBS, SIMULATED_NEW_JOBS } from './jobData'
import { rankJobs, normalize } from './search'
import { isWithinArea, distanceToPlace } from './geo'

/**
 * Stillingene tjenesten kjenner til.
 *
 * Ligger i en egen liste framfor å lese `JOBS` direkte, slik at nye annonser
 * kan komme til underveis – det er dette som gjør at varsling om nye treff
 * kan demonstreres uten en ekte backend.
 */
let jobPool: Job[] = [...JOBS]

/** Alle kjente stillinger. Brukes av lagrede søk når de ser etter nye treff. */
export function getAllJobs(): Job[] {
  return [...jobPool]
}

/**
 * Legger til én ny stilling fra listen over simulerte utlysninger.
 * Returnerer stillingen, eller null når det ikke er flere igjen.
 */
export function publishSimulatedJob(): Job | null {
  const next = SIMULATED_NEW_JOBS.find(job => !jobPool.some(existing => existing.id === job.id))
  if (!next) return null
  jobPool = [next, ...jobPool]
  return next
}

/** Tilbakestiller til utgangspunktet. Brukes av testene. */
export function resetJobPool(): void {
  jobPool = [...JOBS]
}

/**
 * Kjører et søk mot en gitt liste stillinger.
 *
 * Skilt ut fra `searchJobs` fordi lagrede søk må kunne bruke nøyaktig samme
 * logikk – ellers ville et varsel kunne peke på en stilling som ikke dukker
 * opp når brukeren kjører søket manuelt.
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

  // Delvise treff er med som standard, men bare når det finnes noe å vise.
  // Uten dette står brukeren igjen med tom liste ved et upresist søk.
  if (filters.includePartialMatches === false) {
    matches = matches.filter(match => !match.isPartial)
  }

  return matches.map(match => ({
    ...match,
    distanceKm: distanceToPlace(filters.location, match.job.location),
  }))
}

/** Kjører et søk mot alle kjente stillinger. */
export async function searchJobs(filters: SearchFilters): Promise<SearchMatch[]> {
  // Etterligner nettverkskall mot Finn og NAV
  await new Promise(resolve => setTimeout(resolve, 350))
  return matchJobs(jobPool, filters)
}

export async function getJobById(id: string): Promise<Job | null> {
  return jobPool.find(job => job.id === id) ?? null
}
