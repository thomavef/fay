/**
 * Tester for søkemotoren.
 *
 * Kjøres med `npm test`. Hver test beskriver et søk som feilet i den gamle
 * versjonen, der hele søkestrengen måtte stå ordrett i ett felt.
 */

import assert from 'node:assert/strict'
import { rankJobs, normalize, tokenize, stem } from '../src/lib/search'
import { matchJobs, getAllJobs } from '../src/lib/jobService'
import { checkForNewMatches } from '../src/lib/savedSearches'
import { distanceToPlace, isWithinArea } from '../src/lib/geo'
import { JOBS, SIMULATED_NEW_JOBS } from '../src/lib/jobData'
import type { SavedSearch, SearchFilters } from '../src/types/job'

let passed = 0
let failed = 0

function test(name: string, fn: () => void): void {
  try {
    fn()
    passed++
    console.log(`  ✓ ${name}`)
  } catch (error) {
    failed++
    console.log(`  ✗ ${name}`)
    console.log(`    ${(error as Error).message.split('\n')[0]}`)
  }
}

function section(name: string): void {
  console.log(`\n${name}`)
}

const titlesFor = (query: string): string[] =>
  rankJobs(JOBS, query).map(match => match.job.title)

const baseFilters = (overrides: Partial<SearchFilters> = {}): SearchFilters => ({
  query: '',
  location: 'Alle',
  radius: 50,
  categories: [],
  ...overrides,
})

section('Normalisering og ordbehandling')

test('æøå normaliseres slik at «okonomi» og «økonomi» er samme ord', () => {
  assert.equal(normalize('Økonomi'), normalize('okonomi'))
  assert.equal(normalize('Sjåfør'), 'sjafor')
  assert.equal(normalize('Lærling'), 'laerling')
})

test('stopord fjernes fra søket', () => {
  assert.deepEqual(tokenize('jobb som lærer i Hamar'), ['laerer', 'hamar'])
})

test('bøyningsendelser faller sammen til samme stamme', () => {
  assert.equal(stem('utvikler'), stem('utvikling'))
  assert.equal(stem('jobber'), stem('jobben'))
})

section('Søk som ga null treff i den gamle versjonen')

test('flerordssøk «frontend utvikler» finner frontend-stillingene', () => {
  const titles = titlesFor('frontend utvikler')
  assert.ok(titles.includes('Frontend-utvikler'), 'fant ikke Frontend-utvikler')
  assert.ok(titles.includes('Full Stack Utvikler'), 'fant ikke Full Stack Utvikler')
})

test('søk på «react» finner stilling der React bare står i kompetansekravene', () => {
  const match = rankJobs(JOBS, 'react').find(m => m.job.title === 'Rådgiver digitalisering')
  assert.ok(match, 'Rådgiver digitalisering ble ikke funnet på «react»')
  assert.ok(
    match.matchedFields.some(field => field === 'stikkord' || field === 'kompetansekrav'),
    `forventet treff i stikkord/kompetansekrav, fikk: ${match.matchedFields.join(', ')}`
  )
})

test('skrivefeil tolereres: «sykepleir» finner sykepleierstillinger', () => {
  const titles = titlesFor('sykepleir')
  assert.ok(titles.some(t => t.includes('Sykepleier')), `fikk: ${titles.slice(0, 3).join(', ')}`)
})

test('søk uten ø: «okonomi» finner økonomistillinger', () => {
  const titles = titlesFor('okonomi')
  assert.ok(titles.length > 0, 'ingen treff på «okonomi»')
  assert.ok(titles.includes('Autorisert regnskapsfører'), `fikk: ${titles.join(', ')}`)
})

test('synonym: «programmerer» finner utviklerstillinger', () => {
  const titles = titlesFor('programmerer')
  assert.ok(
    titles.some(t => t.toLowerCase().includes('utvikler')),
    `fikk: ${titles.slice(0, 3).join(', ')}`
  )
})

test('stemming: «utvikling» finner «utvikler»', () => {
  const titles = titlesFor('utvikling')
  assert.ok(titles.some(t => t.includes('Utvikler') || t.includes('utvikler')))
})

test('fritekst mot beskrivelsen: «hjemmekontor» finner annonsen som nevner det', () => {
  const titles = titlesFor('hjemmekontor')
  assert.ok(titles.includes('Full Stack Utvikler'), `fikk: ${titles.join(', ')}`)
})

section('Rangering og delvise treff')

test('mest relevante treff kommer først', () => {
  const [best] = rankJobs(JOBS, 'maskinlæring python')
  assert.equal(best.job.title, 'Utvikler innen maskinlæring')
})

test('upresist søk gir delvise treff i stedet for tom liste', () => {
  const matches = rankJobs(JOBS, 'sykepleier kvantefysikk')
  assert.ok(matches.length > 0, 'upresist søk ga tom liste')
  assert.ok(matches[0].isPartial, 'treffet burde vært merket som delvis')
})

test('fulle treff rangeres foran delvise', () => {
  const matches = rankJobs(JOBS, 'react typescript')
  const firstPartialIndex = matches.findIndex(m => m.isPartial)
  const lastFullIndex = matches.map(m => m.isPartial).lastIndexOf(false)
  if (firstPartialIndex !== -1 && lastFullIndex !== -1) {
    assert.ok(lastFullIndex < firstPartialIndex, 'delvise treff kom foran fulle')
  }
})

test('søk uten ord returnerer alle stillinger', () => {
  assert.equal(rankJobs(JOBS, '').length, JOBS.length)
})

section('Geografi og radius')

test('avstand Hamar–Gjøvik er om lag 20 km', () => {
  const distance = distanceToPlace('Hamar', 'Gjøvik')
  assert.ok(distance !== null && distance > 15 && distance < 26, `fikk ${distance} km`)
})

test('50 km fra Hamar omfatter Gjøvik, Elverum og Lillehammer', () => {
  for (const place of ['Gjøvik', 'Elverum', 'Lillehammer', 'Stange', 'Brumunddal']) {
    assert.ok(isWithinArea(place, 'Hamar', 50), `${place} falt utenfor 50 km`)
  }
})

test('50 km fra Hamar utelukker Bergen og Kongsvinger', () => {
  assert.ok(!isWithinArea('Bergen', 'Hamar', 50))
  assert.ok(!isWithinArea('Kongsvinger', 'Hamar', 50))
})

test('radius virker: 25 km gir færre stillinger enn 100 km', () => {
  const near = matchJobs(JOBS, baseFilters({ location: 'Hamar', radius: 25 }))
  const far = matchJobs(JOBS, baseFilters({ location: 'Hamar', radius: 100 }))
  assert.ok(near.length < far.length, `25 km: ${near.length}, 100 km: ${far.length}`)
})

test('områdesøk på «Innlandet» gir bare stillinger i Innlandet', () => {
  const matches = matchJobs(JOBS, baseFilters({ location: 'Innlandet' }))
  assert.ok(matches.length > 15, `forventet mange treff, fikk ${matches.length}`)
  assert.ok(matches.every(m => m.job.region === 'Innlandet'))
})

test('avstand oppgis på treffene', () => {
  const match = matchJobs(JOBS, baseFilters({ location: 'Hamar', radius: 100 })).find(
    m => m.job.location === 'Gjøvik'
  )
  assert.ok(match && typeof match.distanceKm === 'number')
})

section('Filtre kombinert med søk')

test('fagområdefilter begrenser resultatet', () => {
  const matches = matchJobs(JOBS, baseFilters({ categories: ['Helse og Omsorg'] }))
  assert.ok(matches.length > 0)
  assert.ok(matches.every(m => m.job.categories.some(c => c.includes('Helse'))))
})

test('stillingstype filtrerer på deltid', () => {
  const matches = matchJobs(JOBS, baseFilters({ employmentType: 'part-time' }))
  assert.ok(matches.length > 0)
  assert.ok(matches.every(m => m.job.employmentType === 'part-time'))
})

test('søk og sted kombineres', () => {
  const matches = matchJobs(JOBS, baseFilters({ query: 'utvikler', location: 'Hamar', radius: 30 }))
  assert.ok(matches.length > 0)
  assert.ok(matches.every(m => (m.distanceKm ?? 0) <= 30))
})

section('Lagrede søk og varsling')

const savedSearch: SavedSearch = {
  id: 'test-1',
  name: 'Utviklerjobber rundt Hamar',
  filters: baseFilters({ query: 'utvikler react', location: 'Hamar', radius: 50 }),
  createdAt: new Date().toISOString(),
  lastCheckedAt: new Date().toISOString(),
  seenJobIds: [],
  notifyEnabled: true,
}

test('et nylagret søk med alle treff markert som sett gir ingen varsler', () => {
  const currentMatches = matchJobs(JOBS, savedSearch.filters).map(m => m.job.id)
  const seeded = { ...savedSearch, seenJobIds: currentMatches }
  assert.equal(checkForNewMatches(seeded, JOBS).length, 0)
})

test('en ny stilling som treffer søket blir oppdaget', () => {
  const currentMatches = matchJobs(JOBS, savedSearch.filters).map(m => m.job.id)
  const seeded = { ...savedSearch, seenJobIds: currentMatches }

  const newReactJob = SIMULATED_NEW_JOBS.find(job => job.id === 'ny-1')!
  const newMatches = checkForNewMatches(seeded, [newReactJob, ...JOBS])

  assert.equal(newMatches.length, 1)
  assert.equal(newMatches[0].id, 'ny-1')
})

test('en ny stilling utenfor søkeområdet varsler ikke', () => {
  const helseSearch: SavedSearch = {
    ...savedSearch,
    filters: baseFilters({ query: 'sykepleier', location: 'Hamar', radius: 10 }),
  }
  const currentMatches = matchJobs(JOBS, helseSearch.filters).map(m => m.job.id)
  const seeded = { ...helseSearch, seenJobIds: currentMatches }

  // Sykepleierstilling i Brumunddal ligger utenfor 10 km fra Hamar
  const distantJob = SIMULATED_NEW_JOBS.find(job => job.id === 'ny-2')!
  assert.equal(checkForNewMatches(seeded, [distantJob, ...JOBS]).length, 0)
})

test('alle stillinger er tilgjengelige via tjenesten', () => {
  assert.equal(getAllJobs().length, JOBS.length)
})

console.log(`\n${passed} bestått, ${failed} feilet\n`)
process.exit(failed > 0 ? 1 : 0)
