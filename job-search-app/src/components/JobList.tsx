import type { SearchMatch } from '@/types/job'
import JobCard from './JobCard'

interface JobListProps {
  matches: SearchMatch[]
  isLoading?: boolean
  searchLocation?: string
  /** Id-er på stillinger som er nye siden forrige varsel. */
  newJobIds?: string[]
}

export default function JobList({
  matches,
  isLoading,
  searchLocation,
  newJobIds = [],
}: JobListProps) {
  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
        <p className="mt-4 text-gray-600">Søker etter jobber…</p>
      </div>
    )
  }

  if (matches.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-lg shadow-md">
        <div className="text-6xl mb-4">🔍</div>
        <h3 className="text-xl font-semibold text-gray-800 mb-2">Ingen jobber funnet</h3>
        <p className="text-gray-600 max-w-md mx-auto">
          Prøv færre søkeord, et større område eller en større radius.
        </p>
      </div>
    )
  }

  const fullMatches = matches.filter(match => !match.isPartial)
  const partialMatches = matches.filter(match => match.isPartial)
  const isNew = (id: string) => newJobIds.includes(id)

  return (
    <div>
      <p className="mb-4 text-gray-700">
        Viser <span className="font-semibold">{matches.length}</span>{' '}
        {matches.length === 1 ? 'stilling' : 'stillinger'}
        {partialMatches.length > 0 && fullMatches.length > 0 && (
          <span className="text-gray-500">
            {' '}
            — {fullMatches.length} med treff på alt du søkte etter
          </span>
        )}
      </p>

      <div className="space-y-4">
        {fullMatches.map(match => (
          <JobCard
            key={match.job.id}
            match={match}
            searchLocation={searchLocation}
            isNew={isNew(match.job.id)}
          />
        ))}
      </div>

      {/* Delvise treff skjules ikke – et upresist søk skal gi noe å gå videre
          på framfor en tom liste. */}
      {partialMatches.length > 0 && (
        <div className="mt-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-px bg-gray-300 flex-1" />
            <h2 className="text-sm font-medium text-gray-600">
              Delvise treff — passer på noe av det du søkte etter
            </h2>
            <div className="h-px bg-gray-300 flex-1" />
          </div>
          <div className="space-y-4">
            {partialMatches.map(match => (
              <JobCard
                key={match.job.id}
                match={match}
                searchLocation={searchLocation}
                isNew={isNew(match.job.id)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
