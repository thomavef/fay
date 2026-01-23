import { Job } from '@/types/job'
import JobCard from './JobCard'

interface JobListProps {
  jobs: Job[]
  isLoading?: boolean
}

export default function JobList({ jobs, isLoading }: JobListProps) {
  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <p className="mt-4 text-gray-600">Søker etter jobber...</p>
      </div>
    )
  }

  if (jobs.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-lg shadow-md">
        <div className="text-6xl mb-4">🔍</div>
        <h3 className="text-xl font-semibold text-gray-800 mb-2">
          Ingen jobber funnet
        </h3>
        <p className="text-gray-600">
          Prøv å justere søkekriteriene dine for å finne flere resultater.
        </p>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-4 flex justify-between items-center">
        <p className="text-gray-700">
          Viser <span className="font-semibold">{jobs.length}</span> {jobs.length === 1 ? 'stilling' : 'stillinger'}
        </p>
      </div>

      <div className="space-y-4">
        {jobs.map(job => (
          <JobCard key={job.id} job={job} />
        ))}
      </div>
    </div>
  )
}
