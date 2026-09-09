'use client'

import type { JobAlert, SavedSearch, SearchFilters } from '@/types/job'
import { EMPLOYMENT_TYPES } from '@/lib/constants'

interface SavedSearchPanelProps {
  savedSearches: SavedSearch[]
  alerts: JobAlert[]
  notificationState: NotificationPermission | 'unsupported'
  onRun: (search: SavedSearch) => void
  onDelete: (id: string) => void
  onToggleNotify: (id: string) => void
  onMarkRead: (id: string) => void
  onEnableBrowserNotifications: () => void
}

/** Kort tekstlig oppsummering av hva et lagret søk leter etter. */
function describeFilters(filters: SearchFilters): string {
  const parts: string[] = []

  parts.push(filters.query ? `«${filters.query}»` : 'alle stillinger')

  if (filters.location && filters.location !== 'Alle') {
    const radiusText = filters.radius ? ` + ${filters.radius} km` : ''
    parts.push(`i ${filters.location}${radiusText}`)
  } else {
    parts.push('i hele landet')
  }

  if (filters.categories.length > 0) {
    parts.push(filters.categories.join(', '))
  }

  if (filters.employmentType) {
    const label = EMPLOYMENT_TYPES.find(type => type.id === filters.employmentType)?.name
    if (label) parts.push(label.toLowerCase())
  }

  return parts.join(' · ')
}

export default function SavedSearchPanel({
  savedSearches,
  alerts,
  notificationState,
  onRun,
  onDelete,
  onToggleNotify,
  onMarkRead,
  onEnableBrowserNotifications,
}: SavedSearchPanelProps) {
  const alertFor = (id: string) => alerts.find(alert => alert.savedSearchId === id)
  const totalNew = alerts.reduce((sum, alert) => sum + alert.jobs.length, 0)

  if (savedSearches.length === 0) {
    return (
      <aside className="bg-white rounded-lg shadow-md p-6 mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-2">🔔 Lagrede søk</h2>
        <p className="text-sm text-gray-600">
          Kjør et søk du er fornøyd med, og trykk <strong>«Lagre søk og varsle meg»</strong>.
          Da får du beskjed her når det dukker opp nye stillinger som passer.
        </p>
      </aside>
    )
  }

  return (
    <aside className="bg-white rounded-lg shadow-md p-6 mb-8">
      <div className="flex items-center justify-between gap-4 mb-4 flex-wrap">
        <h2 className="text-lg font-semibold text-gray-900">
          🔔 Lagrede søk
          {totalNew > 0 && (
            <span className="ml-2 px-2 py-0.5 rounded-full text-sm bg-green-600 text-white">
              {totalNew} {totalNew === 1 ? 'ny' : 'nye'}
            </span>
          )}
        </h2>

        {notificationState === 'default' && (
          <button
            type="button"
            onClick={onEnableBrowserNotifications}
            className="text-sm px-3 py-1.5 border border-blue-600 text-blue-600 rounded hover:bg-blue-50"
          >
            Slå på varsler fra nettleseren
          </button>
        )}
        {notificationState === 'denied' && (
          <span className="text-xs text-gray-500">
            Nettleservarsler er blokkert — nye treff vises fortsatt her
          </span>
        )}
        {notificationState === 'granted' && (
          <span className="text-xs text-green-700">✓ Nettleservarsler er på</span>
        )}
      </div>

      <ul className="space-y-3">
        {savedSearches.map(search => {
          const alert = alertFor(search.id)
          const newCount = alert?.jobs.length ?? 0

          return (
            <li
              key={search.id}
              className={`border rounded-md p-4 ${
                newCount > 0 ? 'border-green-400 bg-green-50' : 'border-gray-200'
              }`}
            >
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="flex-1 min-w-[12rem]">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-medium text-gray-900">{search.name}</h3>
                    {newCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-green-600 text-white">
                        {newCount} {newCount === 1 ? 'ny stilling' : 'nye stillinger'}
                      </span>
                    )}
                    {!search.notifyEnabled && (
                      <span className="text-xs text-gray-500">varsling av</span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mt-1">{describeFilters(search.filters)}</p>

                  {alert && (
                    <ul className="mt-2 text-sm text-gray-700 list-disc list-inside">
                      {alert.jobs.slice(0, 3).map(job => (
                        <li key={job.id}>
                          {job.title} — {job.company}, {job.location}
                        </li>
                      ))}
                      {alert.jobs.length > 3 && (
                        <li className="list-none text-gray-500">
                          … og {alert.jobs.length - 3} til
                        </li>
                      )}
                    </ul>
                  )}
                </div>

                <div className="flex gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => onRun(search)}
                    className="text-sm px-3 py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700"
                  >
                    Kjør søket
                  </button>
                  {newCount > 0 && (
                    <button
                      type="button"
                      onClick={() => onMarkRead(search.id)}
                      className="text-sm px-3 py-1.5 border border-gray-300 rounded hover:bg-gray-50"
                    >
                      Marker som lest
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onToggleNotify(search.id)}
                    className="text-sm px-3 py-1.5 border border-gray-300 rounded hover:bg-gray-50"
                  >
                    {search.notifyEnabled ? 'Slå av varsling' : 'Slå på varsling'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(search.id)}
                    aria-label={`Slett søket ${search.name}`}
                    className="text-sm px-3 py-1.5 border border-gray-300 text-gray-600 rounded hover:bg-red-50 hover:text-red-700 hover:border-red-300"
                  >
                    Slett
                  </button>
                </div>
              </div>
            </li>
          )
        })}
      </ul>

      <p className="mt-4 text-xs text-gray-500">
        Søkene lagres bare i denne nettleseren. Varsler vises mens fanen er åpen — se README
        for hva som skal til for varsler på e-post eller når appen er lukket.
      </p>
    </aside>
  )
}
