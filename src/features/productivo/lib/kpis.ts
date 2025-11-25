import { readStorage } from '../../../../src/lib/storage'
import { Animal, SensorReading, STORAGE_KEYS } from '../../../../src/types/entities'

export interface KPIs {
  total: number
  pctVacunadas: number
  alertCount: number
  prodEst: number
}

function safeReadAnimals(): Animal[] {
  return readStorage<Animal[]>(STORAGE_KEYS.animals, [])
}

function safeReadSensors(): SensorReading[] {
  return readStorage<SensorReading[]>(STORAGE_KEYS.sensors, [])
}

export function getKPIs(): KPIs {
  const animals = safeReadAnimals()
  const sensors = safeReadSensors()

  const total = animals.length
  const vacunadas = animals.filter((a) => a.estadoSanitario?.toLowerCase() === 'vacunado').length
  const pctVacunadas = total ? (vacunadas / total) * 100 : 0

  // alertCount placeholder — in future will use alertsSlice
  const alertCount = 0

  // prodEst: simple estimation: avg sensor actividad * 10 * total
  const latestByAnimal = new Map<string, SensorReading>()
  sensors.forEach((s) => {
    const existing = latestByAnimal.get(s.animalId)
    if (!existing || new Date(s.ts).getTime() > new Date(existing.ts).getTime()) {
      latestByAnimal.set(s.animalId, s)
    }
  })

  let sumActividad = 0
  latestByAnimal.forEach((r) => (sumActividad += r.actividad ?? 0))
  const avgActividad = latestByAnimal.size ? sumActividad / latestByAnimal.size : 0
  const prodEst = Math.round(avgActividad * 10 * total)

  return { total, pctVacunadas, alertCount, prodEst }
}

export function getSeries(days = 7): { labels: string[]; dataset: number[] } {
  const sensors = safeReadSensors()
  const now = Date.now()
  const dayMs = 24 * 60 * 60 * 1000
  const buckets: Record<string, { sum: number; count: number }> = {}

  for (let i = days - 1; i >= 0; i--) {
    const ts = new Date(now - i * dayMs).toISOString().slice(0, 10)
    buckets[ts] = { sum: 0, count: 0 }
  }

  sensors.forEach((s) => {
    const key = s.ts.slice(0, 10)
    if (key in buckets) {
      buckets[key].sum += s.actividad ?? 0
      buckets[key].count += 1
    }
  })

  const labels: string[] = []
  const dataset: number[] = []

  Object.keys(buckets)
    .sort()
    .forEach((k) => {
      labels.push(k)
      const { sum, count } = buckets[k]
      const avg = count ? (sum / count) * 10 : 0
      dataset.push(Math.round(avg))
    })

  return { labels, dataset }
}
