import { Job } from '@/types/job'

interface JobCardProps {
  job: Job
}

export default function JobCard({ job }: JobCardProps) {
  const getSourceBadgeColor = (source: string) => {
    switch (source) {
      case 'finn':
        return 'bg-blue-100 text-blue-800'
      case 'nav':
        return 'bg-red-100 text-red-800'
      case 'linkedin':
        return 'bg-indigo-100 text-indigo-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getSourceName = (source: string) => {
    switch (source) {
      case 'finn':
        return 'Finn.no'
      case 'nav':
        return 'Nav.no'
      case 'linkedin':
        return 'LinkedIn'
      default:
        return 'Annet'
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffTime = Math.abs(now.getTime() - date.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

    if (diffDays === 0) return 'I dag'
    if (diffDays === 1) return 'I går'
    if (diffDays < 7) return `${diffDays} dager siden`
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} uker siden`
    return date.toLocaleDateString('no-NO', { day: 'numeric', month: 'short', year: 'numeric' })
  }

  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6 border border-gray-200">
      {/* Header */}
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <h3 className="text-xl font-semibold text-gray-900 mb-1">
            {job.title}
          </h3>
          <p className="text-lg text-gray-700 mb-1">{job.company}</p>
          <p className="text-sm text-gray-600">📍 {job.location}</p>
        </div>
        <div>
          <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getSourceBadgeColor(job.source)}`}>
            {getSourceName(job.source)}
          </span>
        </div>
      </div>

      {/* Description */}
      <p className="text-gray-700 mb-4 line-clamp-3">
        {job.description}
      </p>

      {/* Categories */}
      {job.categories.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {job.categories.map((category, index) => (
            <span
              key={index}
              className="inline-block px-2 py-1 rounded text-xs bg-gray-100 text-gray-700"
            >
              {category}
            </span>
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="flex justify-between items-center pt-4 border-t border-gray-200">
        <div className="text-sm text-gray-600">
          <span>Publisert: {formatDate(job.publishedDate)}</span>
          {job.deadline && (
            <span className="ml-4">
              Søknadsfrist: {new Date(job.deadline).toLocaleDateString('no-NO')}
            </span>
          )}
        </div>
        <a
          href={job.url}
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm font-medium"
        >
          Se stilling →
        </a>
      </div>
    </div>
  )
}
