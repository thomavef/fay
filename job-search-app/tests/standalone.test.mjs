/**
 * Verifiserer at logikken i standalone.html gir samme resultater som
 * TypeScript-versjonen. Henter ut seksjon 1–4 (ren logikk, ingen DOM) og
 * kjører de samme påstandene som tests/search.test.ts.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const html = readFileSync(new URL('../standalone.html', import.meta.url), 'utf8')

const scriptBody = html.split('<script>\n')[1]
if (!scriptBody) throw new Error('Fant ikke det innebygde skriptet')

// Alt før grensesnitt-seksjonen er ren logikk uten DOM-avhengigheter
const logicOnly = scriptBody.split('* 5. GRENSESNITT')[0]
if (logicOnly === scriptBody) throw new Error('Fant ikke seksjonsmarkøren for grensesnittet')

// Kutt den avsluttende kommentarblokken som seksjon 5 åpnet
const cleaned = logicOnly.replace(/\/\*\s*=+\s*$/, '')

const exported = `${cleaned}
return { normalize, tokenize, stem, rankJobs, matchJobs, isWithinArea,
         distanceToPlace, checkForNewMatches, JOBS, SIMULATED_NEW_JOBS, getAllJobs };`

// showStatus hører til grensesnittet, men kalles fra persist() ved feil
const lib = new Function('showStatus', exported)(() => {})

let passed = 0
let failed = 0
const test = (name, fn) => {
  try {
    fn()
    passed++
    console.log(`  ✓ ${name}`)
  } catch (error) {
    failed++
    console.log(`  ✗ ${name}\n    ${error.message.split('\n')[0]}`)
  }
}

const titlesFor = q => lib.rankJobs(lib.JOBS, q).map(m => m.job.title)
const filters = (o = {}) => ({ query: '', location: 'Alle', radius: 50, categories: [], ...o })

console.log('\nstandalone.html — samme påstander som TypeScript-testene')

test('æøå normaliseres likt', () => {
  assert.equal(lib.normalize('Økonomi'), lib.normalize('okonomi'))
  assert.equal(lib.normalize('Sjåfør'), 'sjafor')
})

test('stopord fjernes', () => {
  assert.deepEqual(lib.tokenize('jobb som lærer i Hamar'), ['laerer', 'hamar'])
})

test('bøyningsendelser faller sammen', () => {
  assert.equal(lib.stem('utvikler'), lib.stem('utvikling'))
})

test('flerordssøk «frontend utvikler» finner frontend-stillingene', () => {
  const titles = titlesFor('frontend utvikler')
  assert.ok(titles.includes('Frontend-utvikler'))
  assert.ok(titles.includes('Full Stack Utvikler'))
})

test('«react» finner stilling der React bare står i kompetansekravene', () => {
  const match = lib.rankJobs(lib.JOBS, 'react').find(m => m.job.title === 'Rådgiver digitalisering')
  assert.ok(match, 'Rådgiver digitalisering ikke funnet')
  assert.ok(match.matchedFields.some(f => f === 'stikkord' || f === 'kompetansekrav'))
})

test('skrivefeil tolereres: «sykepleir»', () => {
  assert.ok(titlesFor('sykepleir').some(t => t.includes('Sykepleier')))
})

test('«okonomi» finner økonomistillinger', () => {
  assert.ok(titlesFor('okonomi').includes('Autorisert regnskapsfører'))
})

test('synonym: «programmerer» finner utviklerstillinger', () => {
  assert.ok(titlesFor('programmerer').some(t => t.toLowerCase().includes('utvikler')))
})

test('«hjemmekontor» treffer beskrivelsen', () => {
  assert.ok(titlesFor('hjemmekontor').includes('Full Stack Utvikler'))
})

test('mest relevante treff først', () => {
  assert.equal(lib.rankJobs(lib.JOBS, 'maskinlæring python')[0].job.title, 'Utvikler innen maskinlæring')
})

test('upresist søk gir delvise treff, ikke tom liste', () => {
  const matches = lib.rankJobs(lib.JOBS, 'sykepleier kvantefysikk')
  assert.ok(matches.length > 0)
  assert.ok(matches[0].isPartial)
})

test('avstand Hamar–Gjøvik er om lag 20 km', () => {
  const d = lib.distanceToPlace('Hamar', 'Gjøvik')
  assert.ok(d > 15 && d < 26, `fikk ${d}`)
})

test('50 km fra Hamar omfatter Gjøvik, Elverum, Lillehammer', () => {
  for (const p of ['Gjøvik', 'Elverum', 'Lillehammer', 'Stange', 'Brumunddal']) {
    assert.ok(lib.isWithinArea(p, 'Hamar', 50), `${p} falt utenfor`)
  }
})

test('50 km fra Hamar utelukker Bergen og Kongsvinger', () => {
  assert.ok(!lib.isWithinArea('Bergen', 'Hamar', 50))
  assert.ok(!lib.isWithinArea('Kongsvinger', 'Hamar', 50))
})

test('radius virker: 25 km gir færre enn 100 km', () => {
  const near = lib.matchJobs(lib.JOBS, filters({ location: 'Hamar', radius: 25 }))
  const far = lib.matchJobs(lib.JOBS, filters({ location: 'Hamar', radius: 100 }))
  assert.ok(near.length < far.length, `25km=${near.length} 100km=${far.length}`)
})

test('områdesøk «Innlandet» gir bare Innlandet-stillinger', () => {
  const matches = lib.matchJobs(lib.JOBS, filters({ location: 'Innlandet' }))
  assert.ok(matches.length > 15)
  assert.ok(matches.every(m => m.job.region === 'Innlandet'))
})

test('nytt treff på lagret søk oppdages', () => {
  const f = filters({ query: 'utvikler react', location: 'Hamar', radius: 50 })
  const seen = lib.matchJobs(lib.JOBS, f).map(m => m.job.id)
  const newJob = lib.SIMULATED_NEW_JOBS.find(j => j.id === 'ny-1')
  const found = lib.checkForNewMatches({ filters: f, seenJobIds: seen }, [newJob, ...lib.JOBS])
  assert.equal(found.length, 1)
  assert.equal(found[0].id, 'ny-1')
})

test('ny stilling utenfor søkeområdet varsler ikke', () => {
  const f = filters({ query: 'sykepleier', location: 'Hamar', radius: 10 })
  const seen = lib.matchJobs(lib.JOBS, f).map(m => m.job.id)
  const distant = lib.SIMULATED_NEW_JOBS.find(j => j.id === 'ny-2')
  assert.equal(lib.checkForNewMatches({ filters: f, seenJobIds: seen }, [distant, ...lib.JOBS]).length, 0)
})

test('standalone har samme antall stillinger som TypeScript-versjonen', () => {
  assert.equal(lib.JOBS.length, 27)
  assert.equal(lib.SIMULATED_NEW_JOBS.length, 3)
})

console.log(`\n${passed} bestått, ${failed} feilet\n`)
process.exit(failed > 0 ? 1 : 0)
