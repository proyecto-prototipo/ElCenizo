import animals from '../../data/animals.json'
import sensorReadings from '../../data/sensor_readings.json'
import lotes from '../../data/lotes.json'
import projects from '../../data/projects.json'
import contributions from '../../data/contributions.json'
import ledger from '../../data/ledger.json'
import climate from '../../data/climate.json'
import { SCHEMA_VERSION, STORAGE_KEYS } from '../types/entities'
import { backupSnapshot, readSchemaMeta, writeSchemaMeta, writeStorage } from './storage'

const SEED_PAYLOAD = {
  [STORAGE_KEYS.animals]: animals,
  [STORAGE_KEYS.sensors]: sensorReadings,
  [STORAGE_KEYS.projects]: projects,
  [STORAGE_KEYS.contributions]: contributions,
  [STORAGE_KEYS.ledger]: ledger,
  [STORAGE_KEYS.lotes]: lotes,
  [STORAGE_KEYS.climate]: climate,
}

function shouldReseed(): boolean {
  const meta = readSchemaMeta()
  if (!meta) {
    return true
  }

  if (meta.schemaVersion !== SCHEMA_VERSION) {
    console.warn(
      `[seed] Schema mismatch detected (stored=${meta.schemaVersion}, current=${SCHEMA_VERSION}). Reseeding data.`
    )
    return true
  }

  return false
}

export function seedLocalStorage(): void {
  if (typeof window === 'undefined') {
    return
  }

  if (!shouldReseed()) {
    return
  }

  const keys = Object.keys(SEED_PAYLOAD)
  backupSnapshot(keys)

  keys.forEach((key) => {
    writeStorage(key, (SEED_PAYLOAD as Record<string, unknown>)[key])
  })

  writeSchemaMeta({ schemaVersion: SCHEMA_VERSION, seededAt: new Date().toISOString() })
}
