/**
 * Tester for NAV-integrasjonen.
 *
 * Bruker en fast kopi av en ekte annonse som testdata, slik at testene kjører
 * uten nett. Strukturen er hentet fra et faktisk svar på
 * /api/v1/feedentry/{uuid}.
 */

import assert from 'node:assert/strict'
import {
  htmlToText,
  deriveSource,
  mapEntryToJob,
  municipalitiesInCounty,
} from '../src/lib/nav/navClient'
import { lookupMunicipality, toTitleCase } from '../src/lib/nav/municipalities'
import { matchJobs } from '../src/lib/jobService'
import { rankJobs } from '../src/lib/search'

let passed = 0
let failed = 0

function test(name: string, fn: () => void): void {
  try {
    fn()
    passed++
    console.log(`  ✓ ${name}`)
  } catch (error) {
    failed++
    console.log(`  ✗ ${name}\n    ${(error as Error).message.split('\n')[0]}`)
  }
}

const REAL_ENTRY = {
  uuid: '5f05d76f-f849-4c19-aba4-2be1b0fd1405',
  status: 'ACTIVE',
  ad_content: {
    uuid: '5f05d76f-f849-4c19-aba4-2be1b0fd1405',
    published: '2026-09-07T00:00:00+02:00',
    expires: '2026-09-22T00:00:00+02:00',
    title: 'Førstekonsulent/rådgiver',
    jobtitle: 'Førstekonsulent/rådgiver',
    description:
      '<h2>Om stillingen</h2><p>Ved vårt kontor i Haugesund er det ledig 100&nbsp;% fast stilling.</p><ul><li>Du m&#229; ha relevant utdanning</li></ul>',
    sourceurl: 'https://jobbnorge.no/ledige-stillinger/stilling/307836',
    source: 'IMPORTAPI',
    applicationUrl: 'https://jobseeker.jobbnorge.no/apply/307836',
    applicationDue: '2026-09-22T00:00:00',
    link: 'https://arbeidsplassen.nav.no/stillinger/stilling/5f05d76f-f849-4c19-aba4-2be1b0fd1405',
    engagementtype: 'Fast',
    extent: 'Heltid',
    sector: 'Offentlig',
    positioncount: 1,
    employer: { name: 'Rogaland friomsorgskontor', orgnr: '974477912' },
    workLocations: [
      { country: 'NORGE', city: 'HAUGESUND', county: 'ROGALAND', municipal: 'HAUGESUND' },
    ],
    occupationCategories: [
      { level1: 'Kontor og økonomi', level2: 'Kontor, forvaltning og saksbehandling' },
    ],
    categoryList: [{ categoryType: 'ESCO', name: 'leder i offentlig forvaltning' }],
  },
}

console.log('\nHTML og kildeutledning')

test('HTML gjøres om til lesbar tekst', () => {
  const text = htmlToText(REAL_ENTRY.ad_content.description)
  assert.ok(!text.includes('<'), `HTML igjen i teksten: ${text}`)
  assert.ok(text.includes('Om stillingen'))
  assert.ok(text.includes('100 % fast stilling'), `fikk: ${text}`)
})

test('HTML-entiteter dekodes', () => {
  assert.ok(htmlToText('<p>Du m&#229; ha erfaring</p>').includes('må ha erfaring'))
  assert.equal(htmlToText('<p>A &amp; B</p>'), 'A & B')
})

test('tom eller manglende beskrivelse gir tom streng', () => {
  assert.equal(htmlToText(null), '')
  assert.equal(htmlToText(undefined), '')
})

test('kilden utledes fra sourceurl', () => {
  assert.equal(deriveSource('https://jobbnorge.no/ledige-stillinger/stilling/1'), 'jobbnorge')
  assert.equal(deriveSource('https://www.finn.no/job/fulltime/ad.html?finnkode=1'), 'finn')
  assert.equal(deriveSource('https://candidate.webcruiter.com/cv?advertid=1'), 'webcruiter')
  assert.equal(deriveSource(''), 'nav')
  assert.equal(deriveSource(null), 'nav')
})

console.log('\nMapping av annonse')

const job = mapEntryToJob(REAL_ENTRY)!

test('annonsen mappes til vår Job-type', () => {
  assert.ok(job, 'mapping returnerte null')
  assert.equal(job.id, '5f05d76f-f849-4c19-aba4-2be1b0fd1405')
  assert.equal(job.title, 'Førstekonsulent/rådgiver')
  assert.equal(job.company, 'Rogaland friomsorgskontor')
})

test('sted og fylke skrives som stedsnavn, ikke store bokstaver', () => {
  assert.equal(job.location, 'Haugesund')
  assert.equal(job.region, 'Rogaland')
})

test('kilden blir jobbnorge, ikke nav', () => {
  assert.equal(job.source, 'jobbnorge')
})

test('dato og frist kortes til ISO-dato', () => {
  assert.equal(job.publishedDate, '2026-09-07')
  assert.equal(job.deadline, '2026-09-22')
})

test('stillingstype utledes fra omfang', () => {
  assert.equal(job.employmentType, 'full-time')
  assert.equal(job.sector, 'Offentlig')
})

test('vikariat gjenkjennes fra engasjementstype', () => {
  const entry = {
    ...REAL_ENTRY,
    ad_content: { ...REAL_ENTRY.ad_content, engagementtype: 'Vikariat', extent: 'Heltid' },
  }
  assert.equal(mapEntryToJob(entry)!.employmentType, 'contract')
})

test('deltid gjenkjennes', () => {
  const entry = {
    ...REAL_ENTRY,
    ad_content: { ...REAL_ENTRY.ad_content, engagementtype: 'Fast', extent: 'Deltid' },
  }
  assert.equal(mapEntryToJob(entry)!.employmentType, 'part-time')
})

test('fagområder og stikkord tas med', () => {
  assert.ok(job.categories.includes('Kontor og økonomi'))
  assert.ok(job.keywords?.includes('leder i offentlig forvaltning'))
})

test('annonse uten tittel forkastes i stedet for å gi tomme kort', () => {
  assert.equal(mapEntryToJob({ ad_content: { uuid: 'x' } }), null)
  assert.equal(mapEntryToJob({}), null)
  assert.equal(mapEntryToJob(null), null)
})

console.log('\nKommuner og geografi')

test('kommuneoppslag er uavhengig av store bokstaver', () => {
  assert.equal(lookupMunicipality('HAMAR')?.county, 'Innlandet')
  assert.equal(lookupMunicipality('hamar')?.county, 'Innlandet')
  assert.equal(lookupMunicipality('ukjent kommune'), null)
})

test('kommunenavn med bindestrek skrives riktig', () => {
  assert.equal(toTitleCase('SØR-FRON'), 'Sør-Fron')
  assert.equal(toTitleCase('ØSTRE TOTEN'), 'Østre Toten')
  assert.equal(toTitleCase('HAMAR'), 'Hamar')
})

test('Innlandet har alle 46 kommuner', () => {
  const found = municipalitiesInCounty('Innlandet')
  assert.equal(found.length, 46, `fant ${found.length}`)
  for (const expected of ['HAMAR', 'RINGSAKER', 'LILLEHAMMER', 'TYNSET', 'VANG']) {
    assert.ok(found.includes(expected), `mangler ${expected}`)
  }
})

test('Ringsaker ligger nær Hamar, Tromsø gjør ikke', () => {
  const hamar = lookupMunicipality('HAMAR')!
  const ringsaker = lookupMunicipality('RINGSAKER')!
  const tromso = lookupMunicipality('TROMSØ')!
  assert.ok(Math.abs(hamar.lat - ringsaker.lat) < 0.2)
  assert.ok(Math.abs(hamar.lat - tromso.lat) > 5)
})

console.log('\nSøkemotoren virker på NAV-data')

test('mappede annonser kan søkes med vår motor', () => {
  const jobs = [job]
  assert.equal(rankJobs(jobs, 'førstekonsulent').length, 1)
  // Treffer beskrivelsen, ikke tittelen
  assert.equal(rankJobs(jobs, 'haugesund').length, 1)
  assert.equal(rankJobs(jobs, 'kvantefysikk').length, 0)
})

test('stedsfilter virker på mappede annonser', () => {
  const filters = {
    query: '',
    location: 'Hamar',
    radius: 50,
    categories: [] as string[],
  }
  // Haugesund skal ikke dukke opp i et søk rundt Hamar
  assert.equal(matchJobs([job], filters).length, 0)
})

console.log(`\n${passed} bestått, ${failed} feilet\n`)
process.exit(failed > 0 ? 1 : 0)
