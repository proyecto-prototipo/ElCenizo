const DEFAULT_PREFIX = 'ID'

export function generateId(prefix = DEFAULT_PREFIX): string {
  const random = Math.random().toString(36).slice(2, 7).toUpperCase()
  const stamp = Date.now().toString(36).slice(-4).toUpperCase()
  return `${prefix}-${stamp}${random}`
}