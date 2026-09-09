'use client'

import { useState } from 'react'
import { JOB_CATEGORIES, EMPLOYMENT_TYPES, RADIUS_OPTIONS } from '@/lib/constants'
import { ALL_PLACE_NAMES, ALL_REGION_NAMES, isRegion } from '@/lib/geo'
import type { SearchFilters } from '@/types/job'

interface SearchBarProps {
  onSearch: (filters: SearchFilters) => void
  onSaveSearch: (filters: SearchFilters) => void
  isLoading?: boolean
  /** Sant når det finnes resultater å lagre et søk fra. */
  canSaveSearch?: boolean
}

export default function SearchBar({
  onSearch,
  onSaveSearch,
  isLoading,
  canSaveSearch,
}: SearchBarProps) {
  const [query, setQuery] = useState('')
  const [location, setLocation] = useState('Hamar')
  const [radius, setRadius] = useState(50)
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [employmentType, setEmploymentType] = useState('')
  const [showFilters, setShowFilters] = useState(false)

  // Radius gir bare mening for et enkelt sted – ikke for en hel region
  const radiusApplies = location !== 'Alle' && !isRegion(location)

  const currentFilters = (): SearchFilters => ({
    query,
    location,
    radius,
    categories: selectedCategories,
    employmentType: employmentType || undefined,
  })

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    onSearch(currentFilters())
  }

  const toggleCategory = (categoryName: string) => {
    setSelectedCategories(prev =>
      prev.includes(categoryName)
        ? prev.filter(c => c !== categoryName)
        : [...prev, categoryName]
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-8">
      <form onSubmit={handleSearch}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
          <div>
            <label htmlFor="query" className="block text-sm font-medium text-gray-700 mb-2">
              Søkeord
            </label>
            <input
              type="text"
              id="query"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="F.eks. react utvikler, sykepleier natt"
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-2">
              Sted eller område
            </label>
            <input
              type="text"
              id="location"
              list="place-options"
              value={location}
              onChange={e => setLocation(e.target.value)}
              placeholder="Hamar, Innlandet, Alle …"
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <datalist id="place-options">
              <option value="Alle">Hele landet</option>
              {ALL_REGION_NAMES.map(region => (
                <option key={region} value={region}>
                  Hele fylket
                </option>
              ))}
              {ALL_PLACE_NAMES.map(place => (
                <option key={place} value={place} />
              ))}
            </datalist>
          </div>

          <div>
            <label htmlFor="radius" className="block text-sm font-medium text-gray-700 mb-2">
              Radius
            </label>
            <select
              id="radius"
              value={radius}
              disabled={!radiusApplies}
              onChange={e => setRadius(Number(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:text-gray-400"
            >
              {RADIUS_OPTIONS.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            {!radiusApplies && (
              <p className="mt-1 text-xs text-gray-500">
                {location === 'Alle' ? 'Søker i hele landet' : 'Søker i hele området'}
              </p>
            )}
          </div>
        </div>

        <p className="text-xs text-gray-500 mb-4">
          Søket leser hele annonsen – også kompetansekrav og beskrivelse. Skrivefeil og
          bøyninger tolereres, og «utvikler» finner også «programmerer».
        </p>

        <div className="mb-4">
          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            className="text-blue-600 hover:text-blue-800 font-medium"
          >
            {showFilters ? '▼ Skjul filtre' : '▶ Vis flere filtre'}
          </button>
        </div>

        {showFilters && (
          <div className="border-t pt-4 mb-4">
            <div className="mb-4">
              <label
                htmlFor="employmentType"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Stillingstype
              </label>
              <select
                id="employmentType"
                value={employmentType}
                onChange={e => setEmploymentType(e.target.value)}
                className="w-full md:w-1/3 px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Alle typer</option>
                {EMPLOYMENT_TYPES.map(type => (
                  <option key={type.id} value={type.id}>
                    {type.name}
                  </option>
                ))}
              </select>
            </div>

            <fieldset>
              <legend className="block text-sm font-medium text-gray-700 mb-2">
                Fagområder
              </legend>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                {JOB_CATEGORIES.map(category => (
                  <label
                    key={category.id}
                    className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 p-2 rounded"
                  >
                    <input
                      type="checkbox"
                      checked={selectedCategories.includes(category.name)}
                      onChange={() => toggleCategory(category.name)}
                      className="rounded text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm">{category.name}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={isLoading}
            className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? 'Søker…' : '🔍 Søk etter jobber'}
          </button>

          <button
            type="button"
            onClick={() => onSaveSearch(currentFilters())}
            disabled={!canSaveSearch}
            title={
              canSaveSearch
                ? 'Lagre søket og få varsel om nye treff'
                : 'Kjør et søk først for å kunne lagre det'
            }
            className="px-6 py-3 border-2 border-blue-600 text-blue-600 font-semibold rounded-md hover:bg-blue-50 disabled:border-gray-300 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            🔔 Lagre søk og varsle meg
          </button>
        </div>

        {selectedCategories.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {selectedCategories.map(category => (
              <span
                key={category}
                className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800"
              >
                {category}
                <button
                  type="button"
                  onClick={() => toggleCategory(category)}
                  aria-label={`Fjern ${category}`}
                  className="ml-2 hover:text-blue-600"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
      </form>
    </div>
  )
}
