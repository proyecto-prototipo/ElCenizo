import CryptoJS from 'crypto-js'

export function sha256(obj: unknown): string {
  const serialized = JSON.stringify(obj)
  return CryptoJS.SHA256(serialized).toString()
}

export function sha256SelfTest(): boolean {
  const digest = sha256({ ping: 1, ts: 1700000000 })
  const isValid = typeof digest === 'string' && digest.length === 64
  if (!isValid) {
    console.warn('[hash] Self-test failed, digest length mismatch')
  }
  return isValid
}

if (typeof window !== 'undefined') {
  const mode = (import.meta as any)?.env?.MODE ?? 'production'
  if (mode !== 'production') {
    sha256SelfTest()
  }
}
