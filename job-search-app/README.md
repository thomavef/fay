# 🔎 Jobbsøk Norge

En moderne web-applikasjon for å søke etter jobber i Norge, med fokus på Hamar-området og omegn.

## 🚀 Hurtigstart

**Vil du komme i gang raskt?** Les **[QUICKSTART.md](QUICKSTART.md)** for enkle instruksjoner!

### 3 måter å kjøre appen:

1. **🌐 Åpne `standalone.html`** - Ingen installasjon! Bare dobbeltklikk på filen. (30 sekunder)
2. **☁️ Deploy til Vercel** - Få en egen URL som fungerer på alle enheter. (5 minutter)
3. **💻 Kjør med Node.js** - For utvikling og tilpasning. (10 minutter)

Se [QUICKSTART.md](QUICKSTART.md) for detaljerte instruksjoner!

---

## ✨ Funksjoner

- **Geografisk søk**: Søk etter jobber i Hamar eller definer ditt eget ønskede område
- **Radius-søk**: Juster søkeradius (10-200 km) rundt valgt sted
- **Fagområde-filtrering**: Filtrer på 10+ hovedkategorier inkludert IT, Helse, Ingeniør, Undervisning, m.m.
- **Kompetanse-søk**: Søk på spesifikke kompetanseområder og underkategorier
- **Stillingstype**: Filtrer på heltid, deltid, vikariat eller lærling/praktikant
- **Flere kilder**: Henter jobber fra Finn.no, Nav.no og andre jobbportaler
- **Responsiv design**: Fungerer perfekt på mobil, nettbrett og desktop

## 🚀 Komme i gang

### Forutsetninger

- Node.js 18+ installert
- npm eller yarn

### Installasjon

1. Naviger til prosjektmappen:
```bash
cd job-search-app
```

2. Installer avhengigheter:
```bash
npm install
```

3. Start utviklingsserver:
```bash
npm run dev
```

4. Åpne nettleseren på [http://localhost:3000](http://localhost:3000)

### Bygg for produksjon

```bash
npm run build
npm start
```

## 🏗️ Teknologi

- **Framework**: Next.js 14 (App Router)
- **Språk**: TypeScript
- **Styling**: Tailwind CSS
- **HTTP-klient**: Axios
- **React**: 18.2

## 📁 Prosjektstruktur

```
job-search-app/
├── src/
│   ├── app/              # Next.js App Router
│   │   ├── layout.tsx    # Root layout
│   │   ├── page.tsx      # Hjemmeside
│   │   └── globals.css   # Global styling
│   ├── components/       # React-komponenter
│   │   ├── SearchBar.tsx # Søkebar med filtre
│   │   ├── JobCard.tsx   # Enkelt jobbkort
│   │   └── JobList.tsx   # Liste av jobber
│   ├── lib/              # Utilities og services
│   │   ├── constants.ts  # Kategorier og konstanter
│   │   └── jobService.ts # API-integrasjoner
│   └── types/            # TypeScript types
│       └── job.ts        # Job-relaterte typer
├── package.json
├── tsconfig.json
├── tailwind.config.js
└── next.config.js
```

## 🎯 Bruk

### Grunnleggende søk

1. Skriv inn søkeord (f.eks. "utvikler", "sykepleier")
2. Velg sted (standard: Hamar)
3. Juster radius hvis ønskelig
4. Klikk "Søk etter jobber"

### Avanserte filtre

Klikk på "Vis flere filtre" for å:
- Velge stillingstype (heltid, deltid, etc.)
- Velge ett eller flere fagområder
- Kombinere flere søkekriterier

### Fagområder

Applikasjonen støtter følgende hovedkategorier:

1. **IT og Teknologi**: Utvikling, Sikkerhet, Drift, Support, Data Science, AI/ML
2. **Ingeniør og Teknisk**: Bygg, Elektro, Mekanisk, Prosess, Prosjektledelse
3. **Helse og Omsorg**: Sykepleie, Lege, Helsefagarbeider, Fysioterapi, Psykologi
4. **Undervisning og Pedagogikk**: Grunnskole, Videregående, Barnehage, Høyere utdanning
5. **Økonomi og Finans**: Regnskap, Revisjon, Controlling, Analyse, Rådgivning
6. **Salg og Markedsføring**: B2B, B2C, Digital markedsføring, Produktledelse
7. **Service og Kundeservice**: Kundesupport, Resepsjon, Servitør, Hotell
8. **Transport og Logistikk**: Sjåfør, Lager, Supply Chain, Distribusjon
9. **Kreative Yrker**: Design, Kommunikasjon, Foto/Video, Arkitektur
10. **Ledelse og Administrasjon**: Daglig leder, HR, Prosjektledelse, Kontoradministrasjon

## 🔌 API-integrasjoner

### Nåværende status

Applikasjonen bruker for øyeblikket **mock data** for demonstrasjon. Dette lar deg teste alle funksjonalitetene uten eksterne avhengigheter.

### Fremtidig utvikling

For produksjonsbruk bør følgende API-er integreres i `src/lib/jobService.ts`:

#### Finn.no API
```typescript
// Eksempel: Finn.no API-integrasjon
const finnResponse = await axios.get('https://cache.api.finn.no/iad/search/job', {
  params: {
    q: filters.query,
    location: filters.location,
    // ... andre parametere
  }
})
```

#### Nav.no Arbeidsplassen API
```typescript
// Eksempel: Nav.no API-integrasjon
const navResponse = await axios.get('https://arbeidsplassen.nav.no/public-feed/api/v1/ads', {
  params: {
    q: filters.query,
    location: filters.location,
    // ... andre parametere
  }
})
```

#### LinkedIn Jobs API
Krever LinkedIn API-tilgang og OAuth-autentisering.

### API-nøkler

Hvis du integrerer med ekte API-er, opprett en `.env.local` fil:

```env
FINN_API_KEY=din_finn_api_nøkkel
NAV_API_KEY=din_nav_api_nøkkel
LINKEDIN_CLIENT_ID=din_linkedin_client_id
LINKEDIN_CLIENT_SECRET=din_linkedin_client_secret
```

## 🗺️ Steder

Applikasjonen støtter søk i følgende byer:

- **Hamar** (standard)
- Oslo, Bergen, Trondheim, Stavanger
- Og 20+ andre norske byer

## 🎨 Tilpasning

### Legge til nye fagområder

Rediger `src/lib/constants.ts`:

```typescript
export const JOB_CATEGORIES: JobCategory[] = [
  // ... eksisterende kategorier
  {
    id: 'din-kategori',
    name: 'Din Kategori',
    subcategories: ['Underkategori 1', 'Underkategori 2']
  }
]
```

### Endre standard søkested

I `src/components/SearchBar.tsx`, endre:

```typescript
const [location, setLocation] = useState('Hamar') // Endre til ønsket by
```

### Tilpasse farger

I `tailwind.config.js`:

```javascript
theme: {
  extend: {
    colors: {
      'finn-blue': '#0063FB',  // Finn.no farge
      'nav-red': '#C30000',    // Nav.no farge
      // Legg til dine egne farger her
    },
  },
}
```

## 🐛 Feilsøking

### Portkonflikter

Hvis port 3000 er opptatt:
```bash
PORT=3001 npm run dev
```

### TypeScript-feil

Sjekk at alle avhengigheter er installert:
```bash
npm install
```

### Styling vises ikke

Sørg for at Tailwind er riktig konfigurert og at `globals.css` er importert i `layout.tsx`.

## 📝 Lisens

Dette prosjektet er laget for personlig bruk.

## 🤝 Bidrag

Forbedringer og forslag er velkomne! Noen ideer:

- Integrer med ekte API-er (Finn.no, Nav.no)
- Legg til brukerautentisering
- Lagre favorittjobber
- E-postvarsler for nye jobber
- Jobbstatistikk og analyser
- CV-opplasting og søknadshåndtering

## 📞 Support

Ved spørsmål eller problemer, vennligst opprett en issue i GitHub-repositoriet.

---

**Laget med ❤️ for jobbsøkere i Hamar og resten av Norge**
