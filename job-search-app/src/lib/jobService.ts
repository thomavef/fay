import { Job, SearchFilters } from '@/types/job'

// Mock data for demonstration
// I en ekte implementering ville dette kalle Finn.no API, Nav.no API, osv.
const MOCK_JOBS: Job[] = [
  {
    id: '1',
    title: 'Full Stack Utvikler',
    company: 'Hamar Tech AS',
    location: 'Hamar',
    description: 'Vi søker en erfaren full stack utvikler til å jobbe med moderne webløsninger. Du vil jobbe med React, Node.js, og TypeScript i et spennende team.',
    url: 'https://www.finn.no/job/fulltime/ad.html?finnkode=123456',
    publishedDate: '2026-01-20',
    deadline: '2026-02-15',
    source: 'finn',
    categories: ['IT og Teknologi', 'Utvikling'],
    employmentType: 'full-time',
    sector: 'Privat'
  },
  {
    id: '2',
    title: 'Sykepleier',
    company: 'Hamar Kommune',
    location: 'Hamar',
    description: 'Hamar kommune søker sykepleier til hjemmetjenesten. Du vil jobbe med eldre og personer med behov for hjelp i hjemmet.',
    url: 'https://arbeidsplassen.nav.no/stillinger/stilling/123456',
    publishedDate: '2026-01-18',
    deadline: '2026-02-10',
    source: 'nav',
    categories: ['Helse og Omsorg', 'Sykepleie'],
    employmentType: 'full-time',
    sector: 'Offentlig'
  },
  {
    id: '3',
    title: 'Prosjektleder IT',
    company: 'Digital Solutions Norge',
    location: 'Gjøvik',
    description: 'Vi søker en erfaren IT-prosjektleder som kan lede agile team og drive digitale transformasjonsprosjekter for våre kunder.',
    url: 'https://www.finn.no/job/fulltime/ad.html?finnkode=234567',
    publishedDate: '2026-01-22',
    deadline: '2026-03-01',
    source: 'finn',
    categories: ['IT og Teknologi', 'Prosjektledelse'],
    employmentType: 'full-time',
    sector: 'Privat'
  },
  {
    id: '4',
    title: 'Lærer i Norsk',
    company: 'Hamar Videregående Skole',
    location: 'Hamar',
    description: 'Hamar videregående søker norsk lærer til fast stilling. Godkjent lærerutdanning er et krav.',
    url: 'https://www.finn.no/job/fulltime/ad.html?finnkode=345678',
    publishedDate: '2026-01-15',
    deadline: '2026-02-05',
    source: 'finn',
    categories: ['Undervisning og Pedagogikk', 'Videregående'],
    employmentType: 'full-time',
    sector: 'Offentlig'
  },
  {
    id: '5',
    title: 'Regnskapsfører',
    company: 'Hamar Regnskap AS',
    location: 'Hamar',
    description: 'Etablert regnskapsfirma søker autorisert regnskapsfører. Du vil ha ansvar for et variert kundespekter innen SMB.',
    url: 'https://www.finn.no/job/fulltime/ad.html?finnkode=456789',
    publishedDate: '2026-01-19',
    deadline: '2026-02-20',
    source: 'finn',
    categories: ['Økonomi og Finans', 'Regnskap'],
    employmentType: 'full-time',
    sector: 'Privat'
  },
  {
    id: '6',
    title: 'Utvikler innen AI/ML',
    company: 'Innovation Labs Norway',
    location: 'Lillehammer',
    description: 'Spennende mulighet for en AI/ML-utvikler til å jobbe med maskinlæring og kunstig intelligens. Erfaring med Python, TensorFlow og PyTorch er ønskelig.',
    url: 'https://www.finn.no/job/fulltime/ad.html?finnkode=567890',
    publishedDate: '2026-01-21',
    deadline: '2026-02-28',
    source: 'finn',
    categories: ['IT og Teknologi', 'AI/ML'],
    employmentType: 'full-time',
    sector: 'Privat'
  },
  {
    id: '7',
    title: 'Vernepleier',
    company: 'Hedmark Omsorg',
    location: 'Elverum',
    description: 'Vi søker vernepleier til bofellesskap for utviklingshemmede. Fagutdanning som vernepleier er krav.',
    url: 'https://arbeidsplassen.nav.no/stillinger/stilling/234567',
    publishedDate: '2026-01-17',
    deadline: '2026-02-12',
    source: 'nav',
    categories: ['Helse og Omsorg'],
    employmentType: 'full-time',
    sector: 'Offentlig'
  },
  {
    id: '8',
    title: 'Selger B2B',
    company: 'Tech Sales AS',
    location: 'Hamar',
    description: 'Erfaren selger søkes til B2B-salg av IT-løsninger. Du vil jobbe med bedriftskunder i Innlandet-regionen.',
    url: 'https://www.finn.no/job/fulltime/ad.html?finnkode=678901',
    publishedDate: '2026-01-16',
    deadline: '2026-02-15',
    source: 'finn',
    categories: ['Salg og Markedsføring', 'B2B Salg'],
    employmentType: 'full-time',
    sector: 'Privat'
  },
  {
    id: '9',
    title: 'Frontend Utvikler',
    company: 'WebDesign Norway',
    location: 'Gjøvik',
    description: 'Vi søker frontend-utvikler med god erfaring i React og moderne CSS. Du vil jobbe med spennende webprosjekter for både offentlige og private kunder.',
    url: 'https://www.finn.no/job/fulltime/ad.html?finnkode=789012',
    publishedDate: '2026-01-23',
    deadline: '2026-02-25',
    source: 'finn',
    categories: ['IT og Teknologi', 'Utvikling'],
    employmentType: 'full-time',
    sector: 'Privat'
  },
  {
    id: '10',
    title: 'Barnehagelærer',
    company: 'Barnehagen Eventyrskogen',
    location: 'Hamar',
    description: 'Trivelig barnehage søker barnehagelærer. Vi har fokus på lek, læring og gode relasjoner.',
    url: 'https://www.finn.no/job/fulltime/ad.html?finnkode=890123',
    publishedDate: '2026-01-14',
    deadline: '2026-02-08',
    source: 'finn',
    categories: ['Undervisning og Pedagogikk', 'Barnehage'],
    employmentType: 'full-time',
    sector: 'Privat'
  }
]

// Simulerer et API-kall til jobbsøk-tjenester
export async function searchJobs(filters: SearchFilters): Promise<Job[]> {
  // I en ekte implementering ville dette være et faktisk API-kall
  // await axios.get('https://api.finn.no/jobs', { params: filters })
  // await axios.get('https://arbeidsplassen.nav.no/public-feed/api/v1/ads', { params: filters })

  // Simulerer latency
  await new Promise(resolve => setTimeout(resolve, 500))

  let results = [...MOCK_JOBS]

  // Filtrer basert på søkekriterier
  if (filters.query) {
    const queryLower = filters.query.toLowerCase()
    results = results.filter(job =>
      job.title.toLowerCase().includes(queryLower) ||
      job.description.toLowerCase().includes(queryLower) ||
      job.company.toLowerCase().includes(queryLower)
    )
  }

  if (filters.location && filters.location !== 'Alle') {
    results = results.filter(job =>
      job.location.toLowerCase().includes(filters.location.toLowerCase())
    )
  }

  if (filters.categories.length > 0) {
    results = results.filter(job =>
      job.categories.some(cat =>
        filters.categories.some(filterCat =>
          cat.toLowerCase().includes(filterCat.toLowerCase())
        )
      )
    )
  }

  if (filters.employmentType) {
    results = results.filter(job => job.employmentType === filters.employmentType)
  }

  return results
}

// Hjelper-funksjon for å hente en enkelt jobb
export async function getJobById(id: string): Promise<Job | null> {
  await new Promise(resolve => setTimeout(resolve, 200))
  return MOCK_JOBS.find(job => job.id === id) || null
}
