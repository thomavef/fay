'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import SearchBar from '@/components/SearchBar'
import JobList from '@/components/JobList'
import SavedSearchPanel from '@/components/SavedSearchPanel'
import type { JobAlert, SavedSearch, SearchFilters, SearchMatch } from '@/types/job'
import { searchJobs, matchJobs, getAllJobs, publishSimulatedJob } from '@/lib/jobService'
import {
  checkAllSavedSearches,
  createSavedSearch,
  deleteSavedSearch,
  loadSavedSearches,
  markJobsAsSeen,
  notificationPermission,
  requestNotificationPermission,
  showBrowserNotification,
  toggleNotifications,
} from '@/lib/savedSearches'

/** Hvor ofte lagrede søk sjekkes for nye treff. */
const POLL_INTERVAL_MS = 15_000

export default function Home() {
  const [matches, setMatches] = useState<SearchMatch[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)
  const [activeFilters, setActiveFilters] = useState<SearchFilters | null>(null)

  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>([])
  const [alerts, setAlerts] = useState<JobAlert[]>([])
  const [notificationState, setNotificationState] = useState<
    NotificationPermission | 'unsupported'
  >('unsupported')
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [dataSource, setDataSource] = useState<'nav' | 'example' | null>(null)

  // Holder styr på hva vi allerede har varslet om, så samme stilling ikke
  // utløser et nytt nettleservarsel ved hver runde med polling.
  const notifiedJobIds = useRef<Set<string>>(new Set())

  const newJobIds = alerts.flatMap(alert => alert.jobs.map(job => job.id))

  const refreshAlerts = useCallback((options: { notify: boolean }) => {
    const found = checkAllSavedSearches(getAllJobs())
    setAlerts(found)

    if (!options.notify) return

    for (const alert of found) {
      const unnotified = alert.jobs.filter(job => !notifiedJobIds.current.has(job.id))
      if (unnotified.length === 0) continue

      showBrowserNotification({ ...alert, jobs: unnotified })
      unnotified.forEach(job => notifiedJobIds.current.add(job.id))
    }
  }, [])

  useEffect(() => {
    setSavedSearches(loadSavedSearches())
    setNotificationState(notificationPermission())
    refreshAlerts({ notify: false })
  }, [refreshAlerts])

  useEffect(() => {
    const timer = setInterval(() => refreshAlerts({ notify: true }), POLL_INTERVAL_MS)
    return () => clearInterval(timer)
  }, [refreshAlerts])

  // Antall nye treff i fanetittelen, så det synes når fanen ligger i bakgrunnen
  useEffect(() => {
    const count = newJobIds.length
    document.title = count > 0 ? `(${count}) Jobbsøk Norge` : 'Jobbsøk Norge'
  }, [newJobIds.length])

  const runSearch = async (filters: SearchFilters) => {
    setIsLoading(true)
    setHasSearched(true)
    setActiveFilters(filters)

    try {
      const outcome = await searchJobs(filters)
      setMatches(outcome.matches)
      setDataSource(outcome.dataSource)
      setStatusMessage(outcome.warning ?? null)
    } catch (error) {
      console.error('Feil ved søk:', error)
      setMatches([])
      setStatusMessage('Noe gikk galt under søket. Prøv igjen.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSaveSearch = (filters: SearchFilters) => {
    const suggestedName = filters.query
      ? `${filters.query} i ${filters.location}`
      : `Alle stillinger i ${filters.location}`

    const name = window.prompt('Hva vil du kalle søket?', suggestedName)
    if (name === null) return

    // Dagens treff regnes som allerede sett, slik at varsler bare gjelder
    // stillinger som dukker opp etter at søket ble lagret.
    const currentIds = matchJobs(getAllJobs(), filters).map(match => match.job.id)
    createSavedSearch(name, filters, currentIds)

    setSavedSearches(loadSavedSearches())
    setStatusMessage(`Søket «${name.trim() || 'Uten navn'}» er lagret. Du får beskjed om nye treff.`)
  }

  const handleRunSavedSearch = (search: SavedSearch) => {
    runSearch(search.filters)
    markJobsAsSeen(search.id, alerts.find(a => a.savedSearchId === search.id)?.jobs.map(j => j.id) ?? [])
    setSavedSearches(loadSavedSearches())
    refreshAlerts({ notify: false })
  }

  const handleDelete = (id: string) => {
    setSavedSearches(deleteSavedSearch(id))
    refreshAlerts({ notify: false })
  }

  const handleToggleNotify = (id: string) => {
    setSavedSearches(toggleNotifications(id))
    refreshAlerts({ notify: false })
  }

  const handleMarkRead = (id: string) => {
    const alert = alerts.find(a => a.savedSearchId === id)
    setSavedSearches(markJobsAsSeen(id, alert?.jobs.map(job => job.id) ?? []))
    refreshAlerts({ notify: false })
  }

  const handleEnableNotifications = async () => {
    await requestNotificationPermission()
    setNotificationState(notificationPermission())
  }

  const handleSimulateNewJob = () => {
    const job = publishSimulatedJob()
    setStatusMessage(
      job
        ? `Ny utlysning publisert: «${job.title}» hos ${job.company} i ${job.location}.`
        : 'Det er ingen flere eksempelstillinger å publisere.'
    )
    if (job) refreshAlerts({ notify: true })
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-bold text-gray-900">🔎 Jobbsøk Norge</h1>
          <p className="mt-2 text-gray-600">
            Søk etter jobber i Hamar og resten av Norge — og få varsel når nye dukker opp
          </p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {statusMessage && (
          <div
            role="status"
            className="mb-6 flex items-start justify-between gap-4 bg-blue-50 border border-blue-200 text-blue-900 rounded-md px-4 py-3"
          >
            <p className="text-sm">{statusMessage}</p>
            <button
              type="button"
              onClick={() => setStatusMessage(null)}
              aria-label="Lukk melding"
              className="text-blue-700 hover:text-blue-900"
            >
              ×
            </button>
          </div>
        )}

        <SearchBar
          onSearch={runSearch}
          onSaveSearch={handleSaveSearch}
          isLoading={isLoading}
          canSaveSearch={hasSearched && !isLoading}
        />

        <SavedSearchPanel
          savedSearches={savedSearches}
          alerts={alerts}
          notificationState={notificationState}
          onRun={handleRunSavedSearch}
          onDelete={handleDelete}
          onToggleNotify={handleToggleNotify}
          onMarkRead={handleMarkRead}
          onEnableBrowserNotifications={handleEnableNotifications}
        />

        {hasSearched ? (
          <>
            {/* Det skal aldri være tvil om resultatene er ekte eller eksempeldata */}
            {dataSource && !isLoading && (
              <p className="mb-4 text-sm">
                {dataSource === 'nav' ? (
                  <span className="text-green-700">
                    ✓ Ekte stillinger fra NAV Arbeidsplassen — som også omfatter annonser
                    publisert via Finn, Jobbnorge og Webcruiter
                  </span>
                ) : (
                  <span className="text-amber-700">
                    ⚠ Viser eksempeldata — NAV kunne ikke nås
                  </span>
                )}
              </p>
            )}
            <JobList
              matches={matches}
              isLoading={isLoading}
              searchLocation={activeFilters?.location}
              newJobIds={newJobIds}
            />
          </>
        ) : (
          <div className="text-center py-12 bg-white rounded-lg shadow-md">
            <div className="text-6xl mb-4">💼</div>
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">
              Velkommen til Jobbsøk Norge
            </h2>
            <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
              Søk etter jobber i Hamar-området eller andre steder i Norge. Søket leser hele
              annonsen, ikke bare overskriften.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto mt-8 text-left">
              <div className="p-6">
                <div className="text-3xl mb-2">🎯</div>
                <h3 className="font-semibold text-gray-800 mb-1">Finner mer</h3>
                <p className="text-sm text-gray-600">
                  Søk på «react» finner også stillinger der React bare står i
                  kompetansekravene.
                </p>
              </div>
              <div className="p-6">
                <div className="text-3xl mb-2">📍</div>
                <h3 className="font-semibold text-gray-800 mb-1">Ekte områdesøk</h3>
                <p className="text-sm text-gray-600">
                  50 km fra Hamar gir treff i Gjøvik, Elverum og Lillehammer. Eller søk i hele
                  Innlandet.
                </p>
              </div>
              <div className="p-6">
                <div className="text-3xl mb-2">🔔</div>
                <h3 className="font-semibold text-gray-800 mb-1">Varsel om nye</h3>
                <p className="text-sm text-gray-600">
                  Lagre et søk, så sier appen fra når det kommer stillinger som passer.
                </p>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-gray-600 text-sm">
            Jobbsøk Norge — finn din neste jobb i Hamar og omegn
          </p>
          <p className="text-center text-gray-500 text-xs mt-2">
            Demoversjon med eksempeldata. Se README for kobling mot Finn.no og NAV.
          </p>
          <div className="text-center mt-4">
            <button
              type="button"
              onClick={handleSimulateNewJob}
              className="text-xs px-3 py-1.5 border border-gray-300 text-gray-600 rounded hover:bg-gray-50"
            >
              🧪 Simuler ny utlysning (for å teste varsling)
            </button>
          </div>
        </div>
      </footer>
    </div>
  )
}
