'use client'

import { useState } from 'react'
import SearchBar from '@/components/SearchBar'
import JobList from '@/components/JobList'
import { Job, SearchFilters } from '@/types/job'
import { searchJobs } from '@/lib/jobService'

export default function Home() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)

  const handleSearch = async (filters: SearchFilters) => {
    setIsLoading(true)
    setHasSearched(true)

    try {
      const results = await searchJobs(filters)
      setJobs(results)
    } catch (error) {
      console.error('Feil ved søk:', error)
      setJobs([])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-bold text-gray-900">
            🔎 Jobbsøk Norge
          </h1>
          <p className="mt-2 text-gray-600">
            Søk etter jobber i Hamar og resten av Norge
          </p>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <SearchBar onSearch={handleSearch} isLoading={isLoading} />

        {hasSearched ? (
          <JobList jobs={jobs} isLoading={isLoading} />
        ) : (
          <div className="text-center py-12 bg-white rounded-lg shadow-md">
            <div className="text-6xl mb-4">💼</div>
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">
              Velkommen til Jobbsøk Norge
            </h2>
            <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
              Søk etter jobber i Hamar-området eller andre steder i Norge.
              Bruk filtrene for å finne stillinger som passer dine interesser og kompetanse.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto mt-8">
              <div className="p-6">
                <div className="text-3xl mb-2">🎯</div>
                <h3 className="font-semibold text-gray-800 mb-1">Tilpasset søk</h3>
                <p className="text-sm text-gray-600">
                  Filtrer på fagområde, kompetanse og interesseområder
                </p>
              </div>
              <div className="p-6">
                <div className="text-3xl mb-2">📍</div>
                <h3 className="font-semibold text-gray-800 mb-1">Geografisk søk</h3>
                <p className="text-sm text-gray-600">
                  Definer område og radius rundt ønsket arbeidssted
                </p>
              </div>
              <div className="p-6">
                <div className="text-3xl mb-2">🔗</div>
                <h3 className="font-semibold text-gray-800 mb-1">Flere kilder</h3>
                <p className="text-sm text-gray-600">
                  Søk på tvers av Finn.no, Nav.no og andre jobbportaler
                </p>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-gray-600 text-sm">
            Jobbsøk Norge - Finn din neste jobb i Hamar og omegn
          </p>
          <p className="text-center text-gray-500 text-xs mt-2">
            Jobber hentes fra Finn.no, Nav.no og andre kilder
          </p>
        </div>
      </footer>
    </div>
  )
}
