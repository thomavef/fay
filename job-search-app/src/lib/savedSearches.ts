/**
 * Lagrede søk og varsling om nye treff.
 *
 * Søkene ligger i nettleserens localStorage – ingen data sendes ut av
 * maskinen. Se `checkForNewMatches` for hvordan «nytt treff» defineres.
 */

import type { Job, JobAlert, SavedSearch, SearchFilters } from '@/types/job'
import { matchJobs } from './jobService'

const STORAGE_KEY = 'jobbsok.savedSearches.v1'

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
}

export function loadSavedSearches(): SavedSearch[] {
  if (!isBrowser()) return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    // Ødelagt eller manipulert lagring skal ikke velte appen
    return []
  }
}

function persist(searches: SavedSearch[]): void {
  if (!isBrowser()) return
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(searches))
}

/**
 * Lagrer et nytt søk.
 *
 * Stillingene som allerede treffer nå merkes som sett med én gang. Uten dette
 * ville brukeren fått varsel om hele dagens resultatliste i det søket ble
 * lagret, og varslene ville mistet betydning.
 */
export function createSavedSearch(
  name: string,
  filters: SearchFilters,
  currentlyMatchingJobIds: string[]
): SavedSearch {
  const saved: SavedSearch = {
    id: `search-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: name.trim() || 'Uten navn',
    filters,
    createdAt: new Date().toISOString(),
    lastCheckedAt: new Date().toISOString(),
    seenJobIds: [...currentlyMatchingJobIds],
    notifyEnabled: true,
  }

  persist([...loadSavedSearches(), saved])
  return saved
}

export function deleteSavedSearch(id: string): SavedSearch[] {
  const remaining = loadSavedSearches().filter(search => search.id !== id)
  persist(remaining)
  return remaining
}

export function updateSavedSearch(id: string, changes: Partial<SavedSearch>): SavedSearch[] {
  const updated = loadSavedSearches().map(search =>
    search.id === id ? { ...search, ...changes } : search
  )
  persist(updated)
  return updated
}

/** Slår varsling av eller på for ett søk. */
export function toggleNotifications(id: string): SavedSearch[] {
  const current = loadSavedSearches().find(search => search.id === id)
  return updateSavedSearch(id, { notifyEnabled: !(current?.notifyEnabled ?? true) })
}

/**
 * Finner stillinger som treffer et lagret søk, men som brukeren ikke har sett.
 * Bruker samme matchelogikk som det manuelle søket.
 */
export function checkForNewMatches(saved: SavedSearch, allJobs: Job[]): Job[] {
  const seen = new Set(saved.seenJobIds)
  return matchJobs(allJobs, saved.filters)
    .map(match => match.job)
    .filter(job => !seen.has(job.id))
}

/** Sjekker alle lagrede søk og returnerer dem som har nye treff. */
export function checkAllSavedSearches(allJobs: Job[]): JobAlert[] {
  const now = new Date().toISOString()
  const alerts: JobAlert[] = []

  for (const saved of loadSavedSearches()) {
    if (!saved.notifyEnabled) continue
    const newJobs = checkForNewMatches(saved, allJobs)
    if (newJobs.length > 0) {
      alerts.push({
        savedSearchId: saved.id,
        savedSearchName: saved.name,
        jobs: newJobs,
        foundAt: now,
      })
    }
  }

  return alerts
}

/** Merker stillinger som lest, slik at de ikke varsles igjen. */
export function markJobsAsSeen(savedSearchId: string, jobIds: string[]): SavedSearch[] {
  const saved = loadSavedSearches().find(search => search.id === savedSearchId)
  if (!saved) return loadSavedSearches()

  const merged = Array.from(new Set([...saved.seenJobIds, ...jobIds]))
  return updateSavedSearch(savedSearchId, {
    seenJobIds: merged,
    lastCheckedAt: new Date().toISOString(),
  })
}

/* -------------------------------------------------------------------------
 * Nettleservarsler
 *
 * Merk: uten en server kan varsler bare vises mens fanen er åpen (den kan
 * gjerne ligge i bakgrunnen). Varsler når appen er helt lukket krever
 * push-tjeneste eller e-post – se README.
 * ---------------------------------------------------------------------- */

export function notificationsSupported(): boolean {
  return isBrowser() && 'Notification' in window
}

export function notificationPermission(): NotificationPermission | 'unsupported' {
  if (!notificationsSupported()) return 'unsupported'
  return Notification.permission
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (!notificationsSupported()) return false
  if (Notification.permission === 'granted') return true
  if (Notification.permission === 'denied') return false

  const result = await Notification.requestPermission()
  return result === 'granted'
}

/** Viser et nettleservarsel for nye treff, hvis brukeren har gitt tillatelse. */
export function showBrowserNotification(alert: JobAlert): void {
  if (!notificationsSupported() || Notification.permission !== 'granted') return

  const count = alert.jobs.length
  const heading = count === 1 ? '1 ny stilling' : `${count} nye stillinger`
  const body =
    count === 1
      ? `${alert.jobs[0].title} – ${alert.jobs[0].company}, ${alert.jobs[0].location}`
      : alert.jobs
          .slice(0, 3)
          .map(job => `${job.title} (${job.location})`)
          .join('\n')

  new Notification(`${heading}: ${alert.savedSearchName}`, {
    body,
    // Gjør at gjentatte varsler for samme søk erstatter hverandre
    tag: alert.savedSearchId,
  })
}
