import { Animal, SensorReading, STORAGE_KEYS } from '../types/entities'
import { mergeSchemaMeta, readSchemaMeta, readStorage, writeStorage } from './storage'

const DEFAULT_BASE = {
  temp: 38.5,
  actividad: 0.65,
  rumia: 1.1,
}

const DEFAULT_JITTER = {
  temp: 0.4,
  actividad: 0.25,
  rumia: 0.25,
}

const DEFAULT_INTERVAL_MS = 60_000

interface SeriesOptions {
  animalIds?: string[]
  hours?: number
  everyMinutes?: number
  persist?: boolean
  baseValues?: Partial<typeof DEFAULT_BASE>
  jitter?: Partial<typeof DEFAULT_JITTER>
  maxPoints?: number
}

interface SimulatorOptions {
  animalIds?: string[]
  intervalMs?: number
  persist?: boolean
  baseValues?: Partial<typeof DEFAULT_BASE>
  jitter?: Partial<typeof DEFAULT_JITTER>
  maxPoints?: number
  immediate?: boolean
  onBatch?: (readings: SensorReading[]) => void
}

interface SimulatorHandle {
  stop: () => void
}

const isBrowser = () => typeof window !== 'undefined'

type MetricKey = keyof typeof DEFAULT_BASE

function getAnimals(candidateIds?: string[]): Animal[] {
  const animals = readStorage<Animal[]>(STORAGE_KEYS.animals, [])
  if (candidateIds && candidateIds.length) {
    const set = new Set(candidateIds)
    return animals.filter((animal) => set.has(animal.id))
  }
  return animals
}

function resolveBase(base?: Partial<typeof DEFAULT_BASE>): typeof DEFAULT_BASE {
  return {
    temp: base?.temp ?? DEFAULT_BASE.temp,
    actividad: base?.actividad ?? DEFAULT_BASE.actividad,
    rumia: base?.rumia ?? DEFAULT_BASE.rumia,
  }
}

function resolveJitter(jitter?: Partial<typeof DEFAULT_JITTER>): typeof DEFAULT_JITTER {
  return {
    temp: jitter?.temp ?? DEFAULT_JITTER.temp,
    actividad: jitter?.actividad ?? DEFAULT_JITTER.actividad,
    rumia: jitter?.rumia ?? DEFAULT_JITTER.rumia,
  }
}

function jitterValue(metric: MetricKey, baseSet: typeof DEFAULT_BASE, jitterSet: typeof DEFAULT_JITTER): number {
  const base = baseSet[metric]
  const jitter = jitterSet[metric]
  const delta = (Math.random() * 2 - 1) * jitter
  const value = base + delta
  if (metric === 'temp') {
    return Number(value.toFixed(2))
  }
  return Number(Math.max(0, value).toFixed(2))
}

function nextTimestamp(lastTs: number | undefined, stepMs: number): number {
  const now = Date.now()
  if (!lastTs) {
    return now
  }
  const tentative = lastTs + stepMs
  if (tentative <= now) {
    return tentative
  }
  return now
}

function getLastSensorTimestamp(readings: SensorReading[]): number | undefined {
  return readings.reduce<number | undefined>((acc, reading) => {
    const ts = new Date(reading.ts).getTime()
    if (!Number.isFinite(ts)) {
      return acc
    }
    if (!acc || ts > acc) {
      return ts
    }
    return acc
  }, undefined)
}

function persistSensors(allReadings: SensorReading[], maxPoints?: number) {
  if (typeof maxPoints === 'number' && maxPoints > 0 && allReadings.length > maxPoints) {
    const slice = allReadings.slice(allReadings.length - maxPoints)
    writeStorage(STORAGE_KEYS.sensors, slice)
    return slice
  }
  writeStorage(STORAGE_KEYS.sensors, allReadings)
  return allReadings
}

export function generateHistoricalSeries(options: SeriesOptions = {}): SensorReading[] {
  const {
    everyMinutes = 15,
    hours = 24,
    animalIds,
    persist = false,
    baseValues,
    jitter,
    maxPoints,
  } = options

  if (!isBrowser()) {
    return []
  }

  const animals = getAnimals(animalIds)
  if (!animals.length) {
    return []
  }

  const stepMs = everyMinutes * 60_000
  const existing = readStorage<SensorReading[]>(STORAGE_KEYS.sensors, [])
  const lastStoredTs = getLastSensorTimestamp(existing)
  const baseSet = resolveBase(baseValues)
  const jitterSet = resolveJitter(jitter)
  const totalSteps = Math.max(1, Math.floor((hours * 60) / everyMinutes))

  const baseMs = lastStoredTs ? lastStoredTs + stepMs : Date.now() - totalSteps * stepMs

  const generated: SensorReading[] = []

  for (let step = 0; step < totalSteps; step += 1) {
    const batchTs = baseMs + step * stepMs
    animals.forEach((animal) => {
      generated.push({
        animalId: animal.id,
        ts: new Date(batchTs).toISOString(),
        temp: jitterValue('temp', baseSet, jitterSet),
        actividad: jitterValue('actividad', baseSet, jitterSet),
        rumia: jitterValue('rumia', baseSet, jitterSet),
      })
    })
  }

  const combined = existing.concat(generated)
  const stored = persist ? persistSensors(combined, maxPoints) : combined

  if (persist && generated.length) {
    const latestTs = getLastSensorTimestamp(stored)
    if (latestTs) {
      mergeSchemaMeta({ sensorLastTs: new Date(latestTs).toISOString() })
    }
  }

  return generated
}

export function start(options: SimulatorOptions = {}): SimulatorHandle {
  const {
    animalIds,
    intervalMs = DEFAULT_INTERVAL_MS,
    persist = true,
    baseValues,
    jitter,
    maxPoints,
    immediate = true,
    onBatch,
  } = options

  if (!isBrowser()) {
    return { stop: () => undefined }
  }

  const animals = getAnimals(animalIds)
  if (!animals.length) {
    console.warn('[simSensors] No hay animales disponibles para simular')
    return { stop: () => undefined }
  }

  const baseSet = resolveBase(baseValues)
  const jitterSet = resolveJitter(jitter)
  const existing = readStorage<SensorReading[]>(STORAGE_KEYS.sensors, [])
  let currentReadings = existing.slice()
  const lastStoredTs = getLastSensorTimestamp(currentReadings)
  const meta = readSchemaMeta()
  const metaLastTs = meta?.sensorLastTs ? new Date(meta.sensorLastTs).getTime() : undefined
  let lastTs = Math.max(lastStoredTs ?? 0, metaLastTs ?? 0, 0)

  mergeSchemaMeta({ sensorBootCount: (meta?.sensorBootCount ?? 0) + 1 })

  const runTick = () => {
    lastTs = nextTimestamp(lastTs, intervalMs)
    const batchTs = new Date(lastTs).toISOString()

    const batch = animals.map<SensorReading>((animal) => ({
      animalId: animal.id,
      ts: batchTs,
      temp: jitterValue('temp', baseSet, jitterSet),
      actividad: jitterValue('actividad', baseSet, jitterSet),
      rumia: jitterValue('rumia', baseSet, jitterSet),
    }))

    if (persist) {
      const updated = currentReadings.concat(batch)
      currentReadings = persistSensors(updated, maxPoints)
      mergeSchemaMeta({ sensorLastTs: batchTs })
    }

    if (onBatch) {
      onBatch(batch)
    }
  }

  if (immediate) {
    runTick()
  }

  const handle = window.setInterval(runTick, intervalMs)

  return {
    stop: () => {
      window.clearInterval(handle)
    },
  }
}
