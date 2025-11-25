export type UserRole = 'tecnico' | 'gestor' | 'inversionista'

export interface Animal {
  id: string
  loteId: string
  raza: string
  sexo: 'H' | 'M' | string
  edadMeses: number
  pesoKg: number
  estadoSanitario: string
  ultControl?: string
}

export type AnimalInput = Omit<Animal, 'id'> & { id?: string }

export interface SensorReading {
  animalId: string
  ts: string
  temp: number
  actividad: number
  rumia: number
  lat?: number
  lng?: number
}

export type SensorReadingInput = SensorReading

export interface Lote {
  id: string
  nombre: string
  lat: number
  lng: number
  areaHa: number
}

export interface Project {
  id: string
  titulo: string
  descripcion: string
  loteId: string
  meta: number
  recaudado: number
  fechaInicio: string
  fechaFin: string
  estado: 'En curso' | 'Financiado' | 'Cerrado' | string
}

export type ProjectInput = Omit<Project, 'id' | 'recaudado' | 'estado'> & {
  id?: string
  recaudado?: number
  estado?: Project['estado']
}

export interface Contribution {
  proyectoId: string
  id: string
  ts: string
  inversionista: string
  monto: number
  email?: string
}

export type ContributionInput = Omit<Contribution, 'id' | 'ts'> & {
  id?: string
  ts?: string
}

export interface LedgerEntry {
  proyectoId: string
  evento: string
  refId: string
  ts: string
  prevHash: string
  hash: string
}

export type LedgerEntryInput = Omit<LedgerEntry, 'prevHash' | 'hash'>

export interface ClimateRecord {
  loteId: string
  fecha: string
  aguaM3: number
  alimentoKg: number
  emisionesCO2eKg: number
  perdidasEvitadasKg: number
}

export interface SchemaMeta {
  schemaVersion: number
  seededAt: string
  sensorLastTs?: string
  sensorBootCount?: number
  lastPdfGeneratedAt?: string
}

export const STORAGE_KEYS = {
  meta: 'ag360:meta',
  role: 'ag360:userRole',
  animals: 'ag360:animals',
  sensors: 'ag360:sensors',
  projects: 'ag360:projects',
  contributions: 'ag360:contribs',
  ledger: 'ag360:ledger',
  climate: 'ag360:climate',
  lotes: 'ag360:lotes'
} as const

export const SCHEMA_VERSION = 1
