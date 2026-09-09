/**
 * Søk mot ekte stillinger fra NAV.
 *
 * Ruten kjører på server av to grunner: tokenet skal ikke være synlig i
 * nettleseren, og NAV-feeden tillater ikke kall fra andre domener.
 *
 * Selve søket gjøres av vår egen motor – NAV leverer bare rådata.
 */

import { NextResponse } from 'next/server'
import type { SearchFilters } from '@/types/job'
import { matchJobs } from '@/lib/jobService'
import { fetchJobsFromNav, municipalitiesInCounty } from '@/lib/nav/navClient'
import { MUNICIPALITIES } from '@/lib/nav/municipalities'
import { getCoordinates, distanceKm, isRegion } from '@/lib/geo'
import { normalize } from '@/lib/search'

// Resultatet avhenger av søkeparametrene, så ruten må ikke forhåndsgenereres
export const dynamic = 'force-dynamic'

/**
 * Hvilke kommuner som er verdt å hente for et gitt søkeområde.
 *
 * Ved å avgrense før henting slipper vi å be NAV om detaljer for annonser vi
 * uansett ville filtrert bort. `null` betyr hele landet.
 */
function municipalitiesForArea(location: string, radius: number): string[] | null {
  if (!location || normalize(location) === normalize('Alle')) return null

  if (isRegion(location)) {
    const found = municipalitiesInCounty(location)
    return found.length > 0 ? found : null
  }

  const centre = getCoordinates(location)
  if (!centre) return null

  // Litt slingringsmonn, siden kommunesenteret ikke er hele kommunen
  const limit = radius + 15
  const nearby = Object.entries(MUNICIPALITIES)
    .filter(([, m]) => distanceKm(centre, { lat: m.lat, lon: m.lon }) <= limit)
    .map(([name]) => name)

  return nearby.length > 0 ? nearby : null
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams

  const filters: SearchFilters = {
    query: params.get('query') ?? '',
    location: params.get('location') ?? 'Alle',
    radius: Number(params.get('radius') ?? 50),
    categories: params.getAll('category'),
    employmentType: params.get('employmentType') || undefined,
  }

  try {
    const { jobs, fromCache, fetchedAt } = await fetchJobsFromNav({
      municipalities: municipalitiesForArea(filters.location, filters.radius) ?? undefined,
      sinceDays: Number(params.get('sinceDays') ?? 14),
    })

    return NextResponse.json({
      matches: matchJobs(jobs, filters),
      meta: { source: 'nav', totalFetched: jobs.length, fromCache, fetchedAt },
    })
  } catch (error) {
    // Nettverksfeil eller nede-API skal gi et tydelig svar, ikke en tom liste
    // som ser ut som «ingen treff»
    return NextResponse.json(
      {
        matches: [],
        meta: {
          source: 'nav',
          error: error instanceof Error ? error.message : 'Ukjent feil mot NAV',
        },
      },
      { status: 502 }
    )
  }
}
