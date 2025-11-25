import { sha256 } from '../lib/hash'
import { STORAGE_KEYS, LedgerEntry } from '../types/entities'
import { readStorage } from '../lib/storage'

// Simple ledger chain integrity test helper (not a full test runner)
export function runLedgerSanityCheck() {
  const ledger = readStorage(STORAGE_KEYS.ledger, []) as any[]
  for (let i = 1; i < ledger.length; i++) {
    const prev: LedgerEntry = ledger[i - 1]
    const cur: LedgerEntry = ledger[i]
    if (cur.prevHash !== prev.hash) {
      return { ok: false, idx: i, message: 'prevHash mismatch' }
    }
    const recomputed = sha256({ proyectoId: cur.proyectoId, evento: cur.evento, refId: cur.refId, ts: cur.ts, prevHash: cur.prevHash })
    if (recomputed !== cur.hash) {
      return { ok: false, idx: i, message: 'hash recompute mismatch' }
    }
  }
  return { ok: true, count: ledger.length }
}
