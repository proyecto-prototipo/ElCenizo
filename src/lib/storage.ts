import { SchemaMeta, STORAGE_KEYS, SCHEMA_VERSION } from '../types/entities'

const isBrowser = () => typeof window !== 'undefined' && !!window.localStorage

export function readStorage<T>(key: string, fallback: T): T {
  if (!isBrowser()) {
    return fallback
  }

  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) {
      return fallback
    }

    const parsed = JSON.parse(raw) as unknown

    if (Array.isArray(fallback)) {
      if (Array.isArray(parsed)) {
        return parsed as T
      }

      if (parsed && typeof parsed === 'object') {
        const state = (parsed as { state?: unknown }).state
        if (Array.isArray(state)) {
          writeStorage(key, state as unknown as T)
          return state as unknown as T
        }

        if (state && typeof state === 'object') {
          const arrayValues = Object.values(state as Record<string, unknown>).filter(Array.isArray)
          if (arrayValues.length === 1) {
            const [value] = arrayValues
            writeStorage(key, value as unknown as T)
            return value as unknown as T
          }
        }
      }

      return fallback
    }

    return parsed as T
  } catch (error) {
    console.warn(`[storage] Failed to parse key "${key}"`, error)
    try {
      window.localStorage.removeItem(key)
    } catch (cleanupError) {
      console.warn('[storage] Cleanup failed', cleanupError)
    }
    return fallback
  }
}

export function writeStorage<T>(key: string, value: T): void {
  if (!isBrowser()) {
    return
  }

  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch (error) {
    console.error(`[storage] Failed to write key "${key}"`, error)
  }
}

export function readSchemaMeta(): SchemaMeta | undefined {
  if (!isBrowser()) {
    return undefined
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.meta)
    return raw ? (JSON.parse(raw) as SchemaMeta) : undefined
  } catch (error) {
    console.warn('[storage] Failed to read schema meta', error)
    return undefined
  }
}

export function writeSchemaMeta(meta: SchemaMeta): void {
  writeStorage(STORAGE_KEYS.meta, meta)
}

export function mergeSchemaMeta(patch: Partial<SchemaMeta>): SchemaMeta {
  const current =
    readSchemaMeta() ?? ({ schemaVersion: SCHEMA_VERSION, seededAt: new Date().toISOString() } as SchemaMeta)
  const next = { ...current, ...patch }
  writeSchemaMeta(next)
  return next
}

export function backupSnapshot(keys: string[], suffix?: string): void {
  if (!isBrowser()) {
    return
  }

  const stamp = suffix ?? new Date().toISOString()
  keys.forEach((key) => {
    const value = window.localStorage.getItem(key)
    if (value) {
      try {
        window.localStorage.setItem(`${key}:backup:${stamp}`, value)
      } catch (error) {
        console.warn(`[storage] Backup failed for key "${key}"`, error)
      }
    }
  })
}

export function clearStorage(keys: string[]): void {
  if (!isBrowser()) {
    return
  }

  keys.forEach((key) => {
    try {
      window.localStorage.removeItem(key)
    } catch (error) {
      console.warn(`[storage] Failed to remove key "${key}"`, error)
    }
  })
}