export interface Job {
  id: string
  title: string
  company: string
  location: string
  description: string
  url: string
  publishedDate: string
  deadline?: string
  source: 'finn' | 'nav' | 'linkedin' | 'other'
  categories: string[]
  employmentType?: 'full-time' | 'part-time' | 'contract' | 'internship'
  sector?: string
}

export interface SearchFilters {
  query: string
  location: string
  radius: number // km from location
  categories: string[]
  employmentType?: string
  sector?: string
}

export interface JobCategory {
  id: string
  name: string
  subcategories?: string[]
}
