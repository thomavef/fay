import type { JobCategory } from '@/types/job'

export { ALL_PLACE_NAMES, ALL_REGION_NAMES } from './geo'

export const JOB_CATEGORIES: JobCategory[] = [
  {
    id: 'it',
    name: 'IT og Teknologi',
    subcategories: ['Utvikling', 'Sikkerhet', 'Drift', 'Support', 'Data Science', 'AI/ML']
  },
  {
    id: 'engineering',
    name: 'Ingeniør og Teknisk',
    subcategories: ['Bygg og Anlegg', 'Elektro', 'Mekanisk', 'Prosess', 'Prosjektledelse']
  },
  {
    id: 'healthcare',
    name: 'Helse og Omsorg',
    subcategories: ['Sykepleie', 'Lege', 'Helsefagarbeider', 'Fysioterapi', 'Psykologi']
  },
  {
    id: 'education',
    name: 'Undervisning og Pedagogikk',
    subcategories: ['Grunnskole', 'Videregående', 'Barnehage', 'Høyere utdanning']
  },
  {
    id: 'business',
    name: 'Økonomi og Finans',
    subcategories: ['Regnskap', 'Revisjon', 'Controlling', 'Analyse', 'Rådgivning']
  },
  {
    id: 'sales',
    name: 'Salg og Markedsføring',
    subcategories: ['B2B Salg', 'B2C Salg', 'Digital markedsføring', 'Produktledelse']
  },
  {
    id: 'service',
    name: 'Service og Kundeservice',
    subcategories: ['Kundesupport', 'Resepsjon', 'Servitør', 'Hotell']
  },
  {
    id: 'logistics',
    name: 'Transport og Logistikk',
    subcategories: ['Sjåfør', 'Lager', 'Supply Chain', 'Distribusjon']
  },
  {
    id: 'creative',
    name: 'Kreative Yrker',
    subcategories: ['Design', 'Kommunikasjon', 'Foto/Video', 'Arkitektur']
  },
  {
    id: 'management',
    name: 'Ledelse og Administrasjon',
    subcategories: ['Daglig leder', 'HR', 'Prosjektledelse', 'Kontoradministrasjon']
  }
]

/**
 * Stedslisten ligger nå i `geo.ts` sammen med koordinatene, slik at det bare
 * finnes én kilde til hvilke steder som kan søkes på.
 */

export const EMPLOYMENT_TYPES = [
  { id: 'full-time', name: 'Heltid' },
  { id: 'part-time', name: 'Deltid' },
  { id: 'contract', name: 'Vikariat' },
  { id: 'internship', name: 'Lærling/Praktikant' }
]

export const RADIUS_OPTIONS = [
  { value: 10, label: '10 km' },
  { value: 25, label: '25 km' },
  { value: 50, label: '50 km' },
  { value: 100, label: '100 km' },
  { value: 200, label: '200 km' }
]
