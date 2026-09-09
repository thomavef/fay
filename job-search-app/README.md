# 🔎 Jobbsøk Norge

En moderne web-applikasjon for å søke etter jobber i Norge, med fokus på Hamar-området og omegn.

## 🚀 Hurtigstart

**Vil du komme i gang raskt?** Les **[QUICKSTART.md](QUICKSTART.md)** for enkle instruksjoner!

### 3 måter å kjøre appen:

1. **🌐 Åpne `standalone.html`** - Ingen installasjon! Bare dobbeltklikk på filen. (30 sekunder). Har alle funksjonene under, inkludert søkemotoren, radius og lagrede søk.
2. **☁️ Deploy til Vercel** - Få en egen URL som fungerer på alle enheter. (5 minutter)
3. **💻 Kjør med Node.js** - For utvikling og tilpasning. (10 minutter)

Se [QUICKSTART.md](QUICKSTART.md) for detaljerte instruksjoner!

---

## ✨ Funksjoner

- **Smartere søk**: Fritekstsøk som deler søket i ord, leter i hele annonsen og tåler skrivefeil
- **Ekte områdesøk**: Radius rundt et sted regnes ut med faktiske koordinater, eller søk i en hel region
- **Lagrede søk og varsling**: Lagre et søk og få beskjed når det dukker opp nye treff
- **Fagområde-filtrering**: Filtrer på 10+ hovedkategorier inkludert IT, Helse, Ingeniør, Undervisning, m.m.
- **Stillingstype**: Filtrer på heltid, deltid, vikariat eller lærling/praktikant
- **Responsiv design**: Fungerer på mobil, nettbrett og desktop

De tre første er nye, og er beskrevet i detalj under.

---

## 🌐 Datakilde: ekte stillinger fra NAV

Appen henter **ekte stillingsannonser** fra NAVs stillingsfeed
([pam-stilling-feed](https://navikt.github.io/pam-stilling-feed/)).

### Hvorfor NAV, og hvor blir Finn av?

Finn.no har **ikke** noe åpent API for stillinger, og skraping bryter vilkårene
deres. Men NAV-feeden er bredere enn navnet tilsier: arbeidsgivere og
rekrutteringssystemer registrerer annonser der, og hver annonse har et
`sourceurl` som peker tilbake til portalen den ble lyst ut på. Vi utleder den
ekte kilden derfra, så kortene viser `Finn.no`, `Jobbnorge`, `Webcruiter` eller
`Nav.no` — ikke bare «NAV».

Det er altså ikke fire separate integrasjoner, men én kilde som allerede
inneholder mye av det de andre har.

### Slik virker det

Feeden er en strøm av **alle** annonser sortert etter endringstidspunkt — ikke
et søke-API. Den gir rådata, og filtreringen gjør vi selv med søkemotoren i
`src/lib/search.ts`. Arbeidsdelingen ser slik ut:

1. `/api/jobs` regner ut hvilke **kommuner** som ligger innenfor søkeområdet
2. Feeden gjennomgås, og sammendrag utenfor området forkastes med én gang
3. Fulle annonsedetaljer hentes bare for de gjenværende
4. Søkemotoren rangerer resultatet

Steg 2 er det som gjør dette praktisk mulig — uten det ville hvert søk krevd
tusenvis av kall.

NAV oppgir sted som kommune (`RINGSAKER`), ikke tettsted (`Brumunddal`).
`src/lib/nav/municipalities.ts` oversetter til koordinater, slik at radiussøket
virker. Innlandet er dekket fullstendig.

### Token

Uten konfigurasjon brukes NAVs **offentlige token**, som er ment for utprøving
og kan byttes ut når som helst. For stabil drift bør du be om et eget:

```env
NAV_API_TOKEN=din_private_nokkel
```

Registrering: [data.nav.no/pages/vilkaar-api-stillingsannonser](https://data.nav.no/pages/vilkaar-api-stillingsannonser)

### Begrensninger, ærlig sagt

- **Kun serverside.** Tokenet må ikke havne i nettleseren, og feeden tillater
  ikke kall fra andre domener. Derfor går alt via `/api/jobs` — og derfor kan
  **`standalone.html` ikke bruke ekte data**. Den kjører fortsatt på
  eksempeldata, og sier det i grensesnittet.
- **Første søk tar tid.** En kald henting for Hamar + 50 km tok ~17 sekunder.
  Resultatet mellomlagres i 15 minutter, så neste søk tar ~0,05 sekunder.
- **Vindu på 14 dager.** Feeden gjennomgås bakover i tid, som standard 14
  dager, med tak på 12 sider og 400 detaljhentinger per synkronisering.
- **Faller tilbake på eksempeldata** hvis NAV ikke svarer, og sier tydelig fra
  i grensesnittet. Et tomt resultat skal aldri kunne forveksles med «ingen
  treff».

## 🔍 Smartere søk

Tidligere sammenlignet søket hele søkestrengen mot stillingstittelen. Det gjorde at
et helt vanlig søk som «frontend utvikler» ga **0 treff**, fordi ingen annonse het
nøyaktig det. Søket er nå bygget om fra bunnen i `src/lib/search.ts`:

- **Ord for ord, ikke hele frasen.** Søkestrengen deles i enkeltord som matches hver
  for seg. «frontend utvikler» finner både «Frontend-utvikler» og «Full Stack Utvikler».
- **Hele annonsen gjennomsøkes**, ikke bare tittelen: tittel, arbeidsgiver, sted,
  fagområde, stikkord, kompetansekrav og beskrivelse. Feltene har ulik vekt — et treff
  i tittelen teller mest, et treff i beskrivelsen minst. Søker du «react» dukker
  «Rådgiver digitalisering» opp fordi React står i kompetansekravene.
- **Toleranse for skrivefeil.** Avstanden mellom ord regnes ut med Levenshtein, så
  «sykepleir» finner sykepleierstillingene.
- **Bøyningsformer.** Endelser fjernes før sammenligning, så «utvikling» finner
  «utvikler».
- **æøå spiller ingen rolle.** «okonomi» finner «økonomi», «sjafor» finner «sjåfør».
- **Synonymer for norske yrkesbegreper.** «utvikler» finner også «programmerer» og
  «developer», «regnskap» finner «controller» og «revisor». Synonymgruppene ligger
  øverst i `src/lib/search.ts` og er enkle å utvide.
- **Delvise treff i stedet for tom liste.** Treffer bare noen av søkeordene, faller
  ikke annonsen bort — den vises nederst, merket som delvis treff. Et upresist søk gir
  dermed alltid noe å gå videre på.
- **Du ser hvorfor treffet kom opp.** Hvert kort viser hvilke felter søkeordene traff i,
  f.eks. «✓ Treff i tittel, kompetansekrav».

Vanlige småord («og», «i», «for», «jobb», «stilling») filtreres bort, siden de bare
skaper støy.

## 🗺️ Ekte områdesøk

Radiusfeltet fantes fra før, men ble aldri brukt i filtreringen — stedsfilteret gjorde
en ren tekstsammenligning av bynavn, så «50 km fra Hamar» ga bare treff i Hamar.

Nå ligger det faktiske koordinater i `src/lib/geo.ts`, og avstanden regnes ut med
haversine-formelen. Et søk med sted **Hamar** og radius **50 km** gir dermed også treff i:

| Sted | Avstand fra Hamar |
|------|-------------------|
| Brumunddal | ~12 km |
| Stange | ~13 km |
| Gjøvik | ~20 km |
| Elverum | ~28 km |
| Lillehammer | ~48 km |

Avstanden vises på hvert treff («20 km fra Hamar»), så du ser med en gang hvor langt
unna jobben er.

Du kan også søke i en **hel region** i stedet for et punkt med radius — velg for
eksempel «Innlandet», så kommer alle stillinger i fylket med uansett avstand.
Regionene og stedene som hører til dem er definert i `src/lib/geo.ts`.

## 🔔 Lagrede søk og varsling

Har du et søk du kjører om igjen, kan du lagre det og få beskjed når det kommer nye
treff. Logikken ligger i `src/lib/savedSearches.ts`.

- **Alt lagres lokalt.** Søkene ligger i nettleserens `localStorage`. Ingenting sendes
  ut av maskinen din, og det finnes ingen konto eller innlogging.
- **Bare det som er nytt varsles.** Stillingene som allerede treffer i det øyeblikket du
  lagrer søket markeres som «sett» med én gang. Ellers ville du fått varsel om hele
  dagens resultatliste, og varslene ville mistet betydning.
- **Samme logikk som det manuelle søket.** Lagrede søk kjører nøyaktig samme
  filtrering og rangering, så et varsel peker aldri på en stilling du ikke finner igjen
  når du kjører søket selv.
- **Tre måter å bli varslet på**: et panel i appen, en teller i fanetittelen
  (`(3) Jobbsøk Norge`), og et nettleservarsel hvis du gir tillatelse til det.
- **Varsling kan slås av og på per søk.**

### Begrensning: varsler krever at fanen er åpen

Dette er verdt å være tydelig på. Appen har ingen server — alt kjører i nettleseren din.
Det betyr at **varsler bare virker mens fanen er åpen**. Fanen kan gjerne ligge i
bakgrunnen bak andre vinduer, men lukker du den, sjekkes ingenting.

Varsler når appen er helt lukket krever noe som kjører uavhengig av nettleseren din.
Konkret ville det bety:

- En liten backend som med jevne mellomrom (f.eks. hver time) henter nye annonser fra
  Finn og NAV.
- Lagring av de lagrede søkene på server i stedet for i `localStorage`, slik at
  backend vet hva den skal se etter.
- Utsending via e-post (f.eks. SMTP eller en e-posttjeneste) eller Web Push, som i
  tillegg krever en service worker og VAPID-nøkler i appen.

Det er ikke bygget. Slik appen står nå, er varsling en funksjon som virker mens du
bruker den.

### 🧪 Simuler ny utlysning

Nederst på siden ligger knappen **«🧪 Simuler ny utlysning»**. Den legger til én ny
stilling i datasettet, slik at du kan se varslingen fungere med én gang i stedet for å
vente på at en ekte ny annonse dukker opp. Lagre et søk først, trykk så på knappen.

## ✅ Testing

```bash
npm test        # 27 tester for søkemotor, geografi og varslingslogikk
npm run typecheck   # TypeScript-sjekk uten å bygge
```

Testene ligger i `tests/search.test.ts`. Hver test i søkedelen beskriver et søk som ga
feil eller ingen treff i den gamle versjonen, så de fungerer også som dokumentasjon på
hva som faktisk er forbedret.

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

### Tester og typesjekk

```bash
npm test          # kjører testene for søk, geografi og varsling
npm run typecheck # TypeScript-sjekk
```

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
│   │   ├── JobList.tsx   # Liste av jobber
│   │   └── SavedSearchPanel.tsx # Lagrede søk og varsler
│   ├── lib/              # Utilities og services
│   │   ├── constants.ts  # Kategorier og konstanter
│   │   ├── search.ts     # Søkemotor: ord, synonymer, stemming, skrivefeil
│   │   ├── geo.ts        # Koordinater, regioner og avstand (haversine)
│   │   ├── savedSearches.ts # Lagrede søk og varsling (localStorage)
│   │   ├── jobData.ts    # Eksempeldata + simulerte nye utlysninger
│   │   └── jobService.ts # Søk, filtrering og API-integrasjoner
│   └── types/            # TypeScript types
│       └── job.ts        # Job-relaterte typer
├── tests/
│   └── search.test.ts    # Tester for søk, geografi og varsling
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

Du trenger ikke treffe tittelen ordrett — skriv gjerne flere ord, som «frontend
utvikler» eller «sykepleier natt», og la søket finne resten.

### Avanserte filtre

Klikk på "Vis flere filtre" for å:
- Velge stillingstype (heltid, deltid, etc.)
- Velge ett eller flere fagområder
- Kombinere flere søkekriterier

### Lagre et søk

Når du har et søk du er fornøyd med, trykk «Lagre søk og varsle meg» og gi det et navn.
Det dukker opp i panelet for lagrede søk, og du får beskjed når det kommer nye treff. Se
[Lagrede søk og varsling](#-lagrede-søk-og-varsling) for hvordan varslingen virker og
hva den ikke kan.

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

## 🔌 API-integrasjon

Ekte data kommer fra NAVs stillingsfeed — se [Datakilde](#-datakilde-ekte-stillinger-fra-nav)
øverst for hvordan det virker og hvilke begrensninger som gjelder.

**Koden ligger i:**

| Fil | Ansvar |
|---|---|
| `src/lib/nav/navClient.ts` | Token, feed-gjennomgang, HTML-rensing, mapping til `Job` |
| `src/lib/nav/municipalities.ts` | Kommune → koordinater, så radius virker |
| `src/app/api/jobs/route.ts` | Serverside-rute som avgrenser område og kjører søket |

**Konfigurasjon** (valgfritt — offentlig token brukes ellers), i `.env.local`:

```env
NAV_API_TOKEN=din_private_nokkel
```

**Om de andre portalene:** Finn.no, Jobbnorge og Webcruiter trenger ikke egne
integrasjoner — annonsene deres kommer med gjennom NAV-feeden, og kilden
utledes fra `sourceurl`. Finn har uansett ikke noe åpent API for stillinger.

## 🗺️ Steder

Stedene ligger i `src/lib/geo.ts`, hver med koordinater slik at radiussøket virker:

- **Hamar** (standard), og resten av Innlandet: Stange, Brumunddal, Moelv, Løten,
  Elverum, Gjøvik, Lillehammer, Raufoss, Rena, Kongsvinger, Tynset, Fagernes, Otta
- Oslo og Akershus, samt byer i resten av landet fra Kristiansand til Alta
- Regioner du kan søke i som helhet: Innlandet, Oslo, Akershus, Østfold, Buskerud,
  Vestfold, Telemark, Agder, Rogaland, Vestland, Møre og Romsdal, Trøndelag,
  Nordland, Troms og Finnmark

Vil du legge til et sted, sett det inn i `PLACES` med koordinater, og i riktig region
under `REGIONS`.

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
- Backend som poller etter nye annonser, så varsling virker med fanen lukket
- E-postvarsler eller Web Push for nye jobber
- Legg til brukerautentisering, så lagrede søk følger deg mellom enheter
- Lagre favorittjobber
- Jobbstatistikk og analyser
- CV-opplasting og søknadshåndtering
- Flere synonymgrupper og steder i `search.ts` og `geo.ts`

## 📞 Support

Ved spørsmål eller problemer, vennligst opprett en issue i GitHub-repositoriet.

---

**Laget med ❤️ for jobbsøkere i Hamar og resten av Norge**
