/**
 * Søkemotor for jobbannonser.
 *
 * Erstatter det gamle `title.includes(query)`-søket, som krevde at hele
 * søkestrengen fantes ordrett i ett enkelt felt. Her deles søket i ord som
 * matches hver for seg mot alle felter i annonsen, med synonymer, stemming
 * og toleranse for skrivefeil.
 */

import type { Job, SearchMatch } from '@/types/job'

/** Ord som bærer lite mening i et jobbsøk og bare skaper støy. */
const STOPWORDS = new Set([
  'og', 'i', 'pa', 'for', 'med', 'en', 'et', 'til', 'av', 'som', 'er', 'the',
  'a', 'an', 'of', 'in', 'om', 'den', 'det', 'de', 'du', 'vi', 'jobb', 'stilling',
])

/**
 * Synonymgrupper for det norske arbeidsmarkedet. Alle ord i en gruppe regnes
 * som beslektede, slik at «utvikler» også finner «programmerer» og «developer».
 * Skrives med æøå her – normaliseres automatisk når indeksen bygges.
 */
const SYNONYM_GROUPS: string[][] = [
  ['utvikler', 'developer', 'programmerer', 'koder', 'utvikling', 'software', 'systemutvikler'],
  ['frontend', 'klientside', 'react', 'vue', 'angular', 'javascript', 'typescript'],
  ['backend', 'serverside', 'api', 'node', 'java', 'python', 'kotlin'],
  ['fullstack', 'full-stack'],
  ['sykepleier', 'nurse', 'pleier', 'spesialsykepleier'],
  ['helsefagarbeider', 'omsorgsarbeider', 'hjelpepleier', 'omsorg'],
  ['lege', 'fastlege', 'legevakt', 'doctor'],
  ['vernepleier', 'miljøterapeut', 'miljøarbeider'],
  ['lærer', 'teacher', 'pedagog', 'undervisning', 'adjunkt', 'lektor'],
  ['barnehagelærer', 'førskolelærer', 'pedagogisk', 'barnehage'],
  ['ingeniør', 'sivilingeniør', 'engineer', 'teknisk'],
  ['elektriker', 'elektro', 'elektrofag', 'automatiker'],
  ['regnskap', 'regnskapsfører', 'økonomi', 'controller', 'revisor', 'revisjon', 'accounting'],
  ['selger', 'salg', 'sales', 'kundeansvarlig', 'kundekonsulent'],
  ['leder', 'manager', 'sjef', 'ledelse', 'avdelingsleder'],
  ['prosjektleder', 'prosjektledelse', 'scrum', 'teamleder'],
  ['designer', 'design', 'ux', 'ui', 'grafisk', 'interaksjonsdesign'],
  ['analytiker', 'analyse', 'dataanalytiker', 'analyst', 'innsikt'],
  ['ai', 'ml', 'maskinlæring', 'kunstig', 'intelligens'],
  ['sikkerhet', 'security', 'informasjonssikkerhet', 'cybersikkerhet'],
  ['drift', 'devops', 'sysadmin', 'systemadministrator', 'infrastruktur', 'sky', 'cloud'],
  ['support', 'brukerstøtte', 'helpdesk', 'servicedesk', 'kundeservice'],
  ['sjåfør', 'yrkessjåfør', 'transport', 'driver'],
  ['lager', 'logistikk', 'lagermedarbeider', 'logistics'],
  ['hr', 'personal', 'rekruttering'],
  ['markedsføring', 'marketing', 'kommunikasjon', 'marked'],
  ['vikariat', 'vikar', 'engasjement', 'midlertidig'],
  ['lærling', 'praktikant', 'trainee', 'internship', 'nyutdannet'],
  ['hjemmekontor', 'remote', 'hybrid', 'fjernarbeid'],
  ['bygg', 'anlegg', 'entreprenør', 'byggeleder'],
]

/**
 * Gjør tekst sammenlignbar: små bokstaver, æøå til ae/o/a og bort med
 * tegnsetting. Gjør at «økonomi» og «okonomi» treffer hverandre.
 */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/æ/g, 'ae')
    .replace(/ø/g, 'o')
    .replace(/å/g, 'a')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9+#\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Oppslag fra normalisert ord til alle beslektede ord. */
const SYNONYM_INDEX: Map<string, Set<string>> = (() => {
  const index = new Map<string, Set<string>>()
  for (const group of SYNONYM_GROUPS) {
    const normalized = group.flatMap(word => normalize(word).split(' ')).filter(w => w.length >= 2)
    for (const word of normalized) {
      const existing = index.get(word) ?? new Set<string>()
      normalized.forEach(w => existing.add(w))
      index.set(word, existing)
    }
  }
  return index
})()

/** Deler tekst i meningsbærende ord. */
export function tokenize(text: string): string[] {
  return Array.from(
    new Set(
      normalize(text)
        .split(' ')
        .filter(word => word.length >= 2 && !STOPWORDS.has(word))
    )
  )
}

/**
 * Fjerner norske bøyningsendelser slik at «utvikler», «utvikling» og
 * «utviklere» faller sammen til samme stamme.
 */
export function stem(word: string): string {
  const suffixes = ['ingene', 'inger', 'ingen', 'ing', 'enes', 'ene', 'ers', 'ere', 'ens', 'er', 'en', 'et', 'e', 's']
  for (const suffix of suffixes) {
    if (word.endsWith(suffix) && word.length - suffix.length >= 4) {
      return word.slice(0, -suffix.length)
    }
  }
  return word
}

/** Levenshtein-avstand, avbrutt så snart den overstiger `max`. */
function editDistance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const current = [i]
    let rowMin = i
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      const value = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + cost)
      current.push(value)
      rowMin = Math.min(rowMin, value)
    }
    if (rowMin > max) return max + 1
    previous = current
  }
  return previous[b.length]
}

/**
 * Sammenligner ett søkeord mot ett ord fra annonsen og returnerer hvor godt
 * de matcher (0 = ikke treff, 1 = eksakt).
 */
function wordSimilarity(queryWord: string, docWord: string): number {
  if (queryWord === docWord) return 1

  const queryStem = stem(queryWord)
  const docStem = stem(docWord)
  if (queryStem === docStem) return 0.95

  // Delord: «utvikl» treffer «utviklingsavdeling», «react» treffer «react-utvikler»
  if (queryWord.length >= 4 && docWord.includes(queryWord)) return 0.8
  if (queryStem.length >= 4 && docStem.startsWith(queryStem)) return 0.8

  // Skrivefeil – krever samme forbokstav for å unngå tilfeldige treff
  if (queryWord.length >= 5 && docWord.length >= 5 && queryWord[0] === docWord[0]) {
    const tolerance = queryWord.length >= 8 ? 2 : 1
    if (editDistance(queryWord, docWord, tolerance) <= tolerance) return 0.7
  }

  return 0
}

/** Felter det søkes i, med vekt for hvor mye et treff der betyr. */
const FIELD_WEIGHTS = {
  title: 12,
  categories: 7,
  keywords: 6,
  requirements: 5,
  company: 4,
  location: 3,
  description: 2,
} as const

type FieldName = keyof typeof FIELD_WEIGHTS

/** Menneskelesbare navn brukt i «Treff i: …» i grensesnittet. */
export const FIELD_LABELS: Record<FieldName, string> = {
  title: 'tittel',
  categories: 'fagområde',
  keywords: 'stikkord',
  requirements: 'kompetansekrav',
  company: 'arbeidsgiver',
  location: 'sted',
  description: 'beskrivelse',
}

/** Bygger ordlister per felt for én annonse. */
function fieldTokens(job: Job): Record<FieldName, string[]> {
  return {
    title: tokenize(job.title),
    categories: tokenize(job.categories.join(' ')),
    keywords: tokenize((job.keywords ?? []).join(' ')),
    requirements: tokenize((job.requirements ?? []).join(' ')),
    company: tokenize(job.company),
    location: tokenize(`${job.location} ${job.region ?? ''}`),
    description: tokenize(job.description),
  }
}

/**
 * Scorer én annonse mot søkeordene.
 *
 * Returnerer både poengsum, hvilke felter som traff og hvor mange av
 * søkeordene som ble dekket – det siste avgjør om treffet er helt eller delvis.
 */
function scoreJob(job: Job, queryTokens: string[]): SearchMatch | null {
  if (queryTokens.length === 0) {
    return { job, score: 0, matchedFields: [], coverage: 1, isPartial: false }
  }

  const fields = fieldTokens(job)
  const matchedFields = new Set<FieldName>()
  let totalScore = 0
  let matchedTokenCount = 0

  for (const queryToken of queryTokens) {
    const related = SYNONYM_INDEX.get(queryToken) ?? SYNONYM_INDEX.get(stem(queryToken))
    let bestScoreForToken = 0
    let bestFieldForToken: FieldName | null = null

    for (const [fieldName, weight] of Object.entries(FIELD_WEIGHTS) as [FieldName, number][]) {
      for (const docWord of fields[fieldName]) {
        // Direkte treff teller fullt, synonymtreff teller mindre
        let similarity = wordSimilarity(queryToken, docWord)
        if (similarity === 0 && related) {
          for (const synonym of related) {
            if (synonym === queryToken) continue
            const synonymSimilarity = wordSimilarity(synonym, docWord)
            if (synonymSimilarity > 0) {
              similarity = Math.max(similarity, synonymSimilarity * 0.6)
            }
          }
        }
        if (similarity === 0) continue

        const fieldScore = similarity * weight
        if (fieldScore > bestScoreForToken) {
          bestScoreForToken = fieldScore
          bestFieldForToken = fieldName
        }
      }
    }

    if (bestScoreForToken > 0 && bestFieldForToken) {
      totalScore += bestScoreForToken
      matchedFields.add(bestFieldForToken)
      matchedTokenCount++
    }
  }

  if (matchedTokenCount === 0) return null

  // Bonus når hele søkefrasen står ordrett i tittelen
  const normalizedTitle = normalize(job.title)
  const normalizedQuery = queryTokens.join(' ')
  if (normalizedTitle.includes(normalizedQuery)) totalScore += 15

  const coverage = matchedTokenCount / queryTokens.length

  return {
    job,
    score: Math.round(totalScore * 10) / 10,
    matchedFields: Array.from(matchedFields).map(field => FIELD_LABELS[field]),
    coverage,
    isPartial: coverage < 1,
  }
}

/**
 * Rangerer annonser mot et fritekstsøk.
 *
 * Annonser som dekker alle søkeordene kommer først. Delvise treff faller ikke
 * bort, men merkes som delvise – slik at et upresist søk gir noe å gå videre
 * på i stedet for en tom liste.
 */
export function rankJobs(jobs: Job[], query: string): SearchMatch[] {
  const queryTokens = tokenize(query)

  if (queryTokens.length === 0) {
    return jobs.map(job => ({ job, score: 0, matchedFields: [], coverage: 1, isPartial: false }))
  }

  return jobs
    .map(job => scoreJob(job, queryTokens))
    .filter((match): match is SearchMatch => match !== null)
    .sort((a, b) => {
      if (b.coverage !== a.coverage) return b.coverage - a.coverage
      return b.score - a.score
    })
}
