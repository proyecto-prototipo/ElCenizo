import { sha256 } from './hash'

export function appendLedgerEntry(entry: { proyectoId: string; evento: string; refId: string; ts: string }) {
  const raw = localStorage.getItem('ag360:ledger')
  const ledger = raw ? JSON.parse(raw) : []
  const prev = ledger.length ? ledger[ledger.length - 1].hash : ''
  const block = { ...entry, prevHash: prev, hash: sha256({ ...entry, prevHash: prev }) }
  ledger.push(block)
  localStorage.setItem('ag360:ledger', JSON.stringify(ledger))
  return block
}
