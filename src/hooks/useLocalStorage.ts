import { useEffect, useState } from 'react'

const isBrowser = () => typeof window !== 'undefined'

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => {
    if (!isBrowser()) {
      return initialValue
    }

    try {
      const raw = window.localStorage.getItem(key)
      if (!raw) {
        return initialValue
      }

      return JSON.parse(raw) as T
    } catch (error) {
      console.warn(`[useLocalStorage] Failed to parse key "${key}"`, error)
      return initialValue
    }
  })

  useEffect(() => {
    if (!isBrowser()) {
      return
    }

    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch (error) {
      console.error(`[useLocalStorage] Failed to write key "${key}"`, error)
    }
  }, [key, value])

  return [value, setValue] as const
}