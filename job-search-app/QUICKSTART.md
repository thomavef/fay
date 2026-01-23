# 🚀 Hurtigstart - 3 enkle måter å kjøre appen

## ⚡ Metode 1: Åpne HTML-filen (ENKLEST!)

**Krever:** Kun en nettleser (Chrome, Firefox, Safari, Edge)
**Tid:** 30 sekunder
**Fungerer på:** PC, Mac, telefon, nettbrett

### Steg-for-steg:

1. **Last ned prosjektet** (hvis ikke allerede gjort):
   - Klikk "Code" → "Download ZIP" på GitHub
   - Pakk ut zip-filen

2. **Åpne filen**:
   - Gå til mappen `job-search-app`
   - **Dobbeltklikk på `standalone.html`**
   - Filen åpnes i nettleseren din!

3. **På telefon:**
   - Send filen til deg selv (e-post, Dropbox, etc.)
   - Åpne filen i mobilnettleseren

**Det er det! Appen kjører nå lokalt i nettleseren din.**

---

## 🌐 Metode 2: Deploy til Vercel (ANBEFALT for deling)

**Krever:** GitHub-konto og Vercel-konto (begge gratis)
**Tid:** 5 minutter
**Fordeler:** Får en egen URL som https://jobbsok-norge.vercel.app

### Steg-for-steg:

1. **Opprett Vercel-konto**:
   - Gå til [vercel.com](https://vercel.com)
   - Klikk "Sign Up" → Velg "Continue with GitHub"
   - Logg inn med GitHub-kontoen din

2. **Import prosjekt**:
   - Klikk "Add New..." → "Project"
   - Velg dette GitHub-repositoriet (fay)
   - Klikk "Import"

3. **Konfigurer**:
   - Root Directory: Skriv `job-search-app`
   - Framework Preset: Next.js (velges automatisk)
   - Klikk "Deploy"

4. **Vent 2-3 minutter** - ferdig! 🎉
   - Du får en URL som: `https://fay-abc123.vercel.app`
   - Denne fungerer på alle enheter (PC, telefon, nettbrett)
   - Alle kan nå åpne denne URL-en!

### Oppdatere appen:
- Gjør endringer i koden
- Push til GitHub
- Vercel deployer automatisk!

---

## 💻 Metode 3: Kjør lokalt med Node.js (For utviklere)

**Krever:** Node.js 18+ installert
**Tid:** 10 minutter (første gang)
**Fordeler:** Full kontroll, kan gjøre endringer

### Installere Node.js:

**Windows/Mac:**
1. Gå til [nodejs.org](https://nodejs.org)
2. Last ned "LTS" versjonen
3. Kjør installeren

**Mac (med Homebrew):**
```bash
brew install node
```

### Kjøre appen:

1. **Åpne terminal/kommandolinje**:
   - Windows: Trykk Win+R, skriv `cmd`, Enter
   - Mac: Trykk Cmd+Space, skriv "Terminal", Enter

2. **Naviger til prosjektet**:
   ```bash
   cd /sti/til/fay/job-search-app
   ```

3. **Installer pakker** (kun første gang):
   ```bash
   npm install
   ```
   Tar 2-3 minutter

4. **Start appen**:
   ```bash
   npm run dev
   ```

5. **Åpne i nettleseren**:
   - Gå til: http://localhost:3000
   - Appen kjører nå!

### Stoppe appen:
- Trykk Ctrl+C i terminalen

---

## 📱 Tilgang fra telefon (når du kjører lokalt)

Hvis du kjører appen lokalt (Metode 3), kan du åpne den på telefonen din:

1. **Finn PC-ens IP-adresse**:

   **Windows:**
   ```bash
   ipconfig
   ```
   Se etter "IPv4 Address" (f.eks. 192.168.1.100)

   **Mac/Linux:**
   ```bash
   ifconfig | grep "inet "
   ```
   Se etter adressen som begynner med 192.168

2. **På telefonen**:
   - Koble til samme WiFi som PC-en
   - Åpne nettleseren
   - Gå til: `http://DIN-IP-ADRESSE:3000`
   - Eksempel: `http://192.168.1.100:3000`

---

## 🎯 Hvilken metode skal jeg velge?

| Metode | Best for | Krever | Kan dele |
|--------|----------|--------|----------|
| **HTML-fil** | Rask testing lokalt | Kun nettleser | ❌ Nei |
| **Vercel** | Dele med andre, produksjon | GitHub-konto | ✅ Ja |
| **Node.js** | Utvikling, endringer | Node.js installert | ❌ Nei (men kan med IP) |

### Mine anbefalinger:

- **Test raskt selv?** → Bruk HTML-filen (Metode 1)
- **Dele med venner/familie?** → Deploy til Vercel (Metode 2)
- **Utvikle/tilpasse appen?** → Kjør med Node.js (Metode 3)

---

## 🆘 Feilsøking

### HTML-filen viser ikke styling
- **Løsning**: Du må være koblet til internett første gang (Tailwind CSS lastes fra CDN)

### Vercel-deployment feiler
- **Løsning**: Sjekk at "Root Directory" er satt til `job-search-app`

### "npm: command not found"
- **Løsning**: Node.js er ikke installert eller ikke i PATH
  - Reinstaller Node.js
  - Restart terminalen

### Port 3000 er opptatt
- **Løsning**: Bruk en annen port:
  ```bash
  PORT=3001 npm run dev
  ```

---

## 🌟 Bonus: Gratis hosting-alternativer

Hvis Vercel ikke fungerer, prøv disse:

1. **Netlify** (netlify.com)
   - Lignende som Vercel
   - Gratis tier
   - Automatisk deployment fra GitHub

2. **GitHub Pages**
   - Gratis hosting på github.io
   - Krever at du bygger appen først:
     ```bash
     npm run build
     npm run export
     ```

3. **Render** (render.com)
   - Gratis tier
   - Enkel å sette opp

---

## ❓ Trenger du hjelp?

- **Problemer med HTML-filen?** → Sjekk at nettleseren er oppdatert
- **Problemer med Vercel?** → Se [Vercel dokumentasjon](https://vercel.com/docs)
- **Problemer med Node.js?** → Prøv [NodeSchool tutorials](https://nodeschool.io)

**Lykke til! 🚀**
