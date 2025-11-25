import { create } from 'zustand'
import { LedgerEntry, STORAGE_KEYS } from '../types/entities'
import { readStorage, writeStorage } from '../lib/storage'
import { sha256 } from '../lib/hash'

interface LedgerState {
  ledger: LedgerEntry[]
  load: () => void
  append: (entry: { proyectoId: string; evento: string; refId: string; ts: string }) => LedgerEntry
  rebuild: () => void
}

export const useLedgerStore = create<LedgerState>((set) => ({
  ledger: [],
  load: () => {
    const raw = readStorage<LedgerEntry[]>(STORAGE_KEYS.ledger, [])
    if (Array.isArray(raw)) {
      set({ ledger: raw })
      return
    }

    const legacy = (raw as unknown as { state?: { ledger?: LedgerEntry[] } })?.state?.ledger
    if (Array.isArray(legacy)) {
      writeStorage(STORAGE_KEYS.ledger, legacy)
      set({ ledger: legacy })
      return
    }

    writeStorage(STORAGE_KEYS.ledger, [])
    set({ ledger: [] })
  },
  append: (entry) => {
    const currentRaw = readStorage<LedgerEntry[]>(STORAGE_KEYS.ledger, [])
    const legacy = (currentRaw as unknown as { state?: { ledger?: LedgerEntry[] } })?.state?.ledger
    const current = Array.isArray(currentRaw) ? currentRaw : Array.isArray(legacy) ? legacy : []
    const prev = current.length ? current[current.length - 1].hash : ''
    const block: LedgerEntry = { ...entry, prevHash: prev, hash: sha256({ ...entry, prevHash: prev }) }
    const next = [...current, block]
    writeStorage(STORAGE_KEYS.ledger, next)
    set({ ledger: next })
    return block
  },
  rebuild: () => {
    const raw = readStorage<LedgerEntry[]>(STORAGE_KEYS.ledger, [])
    const legacy = (raw as unknown as { state?: { ledger?: LedgerEntry[] } })?.state?.ledger
    const source = Array.isArray(raw) ? raw : Array.isArray(legacy) ? legacy : []
    const rebuilt: LedgerEntry[] = []
    source.forEach((r) => {
      const prev = rebuilt.length ? rebuilt[rebuilt.length - 1].hash : ''
      const block = {
        ...r,
        prevHash: prev,
        hash: sha256({ proyectoId: r.proyectoId, evento: r.evento, refId: r.refId, ts: r.ts, prevHash: prev }),
      }
      rebuilt.push(block)
    })
    writeStorage(STORAGE_KEYS.ledger, rebuilt)
    set({ ledger: rebuilt })
  },
}))

export default useLedgerStore
