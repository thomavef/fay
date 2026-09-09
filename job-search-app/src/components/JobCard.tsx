import type { SearchMatch } from '@/types/job'

interface JobCardProps {
  match: SearchMatch
  /** Stedet det ble søkt fra, brukt i «23 km fra Hamar». */
  searchLocation?: string
  /** Markerer stillinger som er nye siden forrige varsel. */
  isNew?: boolean
}

const SOURCE_LABELS: Record<string, { name: string; className: string }> = {
  finn: { name: 'Finn.no', className: 'bg-blue-100 text-blue-800' },
  nav: { name: 'Nav.no', className: 'bg-red-100 text-red-800' },
  jobbnorge: { name: 'Jobbnorge', className: 'bg-emerald-100 text-emerald-800' },
  webcruiter: { name: 'Webcruiter', className: 'bg-purple-100 text-purple-800' },
  linkedin: { name: 'LinkedIn', className: 'bg-indigo-100 text-indigo-800' },
  other: { name: 'Annen portal', className: 'bg-gray-100 text-gray-800' },
}

const EMPLOYMENT_LABELS: Record<string, string> = {
  'full-time': 'Heltid',
  'part-time': 'Deltid',
  contract: 'Vikariat',
  internship: 'Lærling',
}

function formatPublished(dateString: string): string {
  const date = new Date(dateString)
  const days = Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60 * 24))

  if (days <= 0) return 'i dag'
  if (days === 1) return 'i går'
  if (days < 7) return `for ${days} dager siden`
  if (days < 30) return `for ${Math.floor(days / 7)} uker siden`
  return date.toLocaleDateString('no-NO', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function JobCard({ match, searchLocation, isNew }: JobCardProps) {
  const { job, matchedFields, isPartial, distanceKm } = match
  const source = SOURCE_LABELS[job.source] ?? SOURCE_LABELS.other

  const showDistance =
    typeof distanceKm === 'number' &&
    distanceKm > 0 &&
    searchLocation &&
    searchLocation !== 'Alle'

  return (
    <article
      className={`bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6 border ${
        isNew ? 'border-green-400 ring-1 ring-green-200' : 'border-gray-200'
      }`}
    >
      <div className="flex justify-between items-start gap-4 mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            {isNew && (
              <span className="px-2 py-0.5 rounded text-xs font-semibold bg-green-600 text-white">
                NY
              </span>
            )}
            <h3 className="text-xl font-semibold text-gray-900">{job.title}</h3>
          </div>
          <p className="text-lg text-gray-700">{job.company}</p>
          <p className="text-sm text-gray-600">
            📍 {job.location}
            {job.region && job.region !== job.location && (
              <span className="text-gray-500"> · {job.region}</span>
            )}
            {showDistance && (
              <span className="text-gray-500"> · {distanceKm} km fra {searchLocation}</span>
            )}
          </p>
        </div>

        <div className="flex flex-col items-end gap-2 shrink-0">
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${source.className}`}>
            {source.name}
          </span>
          {job.employmentType && (
            <span className="text-xs text-gray-500">
              {EMPLOYMENT_LABELS[job.employmentType]}
            </span>
          )}
        </div>
      </div>

      <p className="text-gray-700 mb-4">{job.description}</p>

      {/* Gjør det tydelig hvorfor stillingen kom opp – særlig nyttig når
          treffet ligger i beskrivelsen og ikke i tittelen. */}
      {matchedFields.length > 0 && (
        <p className="text-sm text-gray-600 mb-3">
          <span className={isPartial ? 'text-amber-700' : 'text-green-700'}>
            {isPartial ? '◐ Delvis treff' : '✓ Treff'}
          </span>{' '}
          i {matchedFields.join(', ')}
        </p>
      )}

      <div className="flex flex-wrap gap-2 mb-4">
        {job.categories.map(category => (
          <span
            key={category}
            className="px-2 py-1 rounded text-xs bg-gray-100 text-gray-700"
          >
            {category}
          </span>
        ))}
        {(job.keywords ?? []).slice(0, 4).map(keyword => (
          <span
            key={keyword}
            className="px-2 py-1 rounded text-xs bg-blue-50 text-blue-700"
          >
            {keyword}
          </span>
        ))}
      </div>

      <div className="flex justify-between items-center gap-4 pt-4 border-t border-gray-200">
        <div className="text-sm text-gray-600">
          <span>Publisert {formatPublished(job.publishedDate)}</span>
          {job.deadline && (
            <span className="ml-3">
              Frist {new Date(job.deadline).toLocaleDateString('no-NO')}
            </span>
          )}
        </div>
        <a
          href={job.url}
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm font-medium whitespace-nowrap"
        >
          Se stilling →
        </a>
      </div>
    </article>
  )
}
