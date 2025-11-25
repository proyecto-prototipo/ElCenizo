import { create } from 'zustand'
import { Animal, STORAGE_KEYS } from '../types/entities'
import { readStorage, writeStorage } from '../lib/storage'

interface AnimalsState {
  animals: Animal[]
  load: () => void
  add: (a: Animal) => void
  update: (id: string, patch: Partial<Animal>) => void
  remove: (id: string) => void
}

export const useAnimalsStore = create<AnimalsState>((set, get) => ({
  animals: [],
  load: () => {
    const raw = readStorage<Animal[]>(STORAGE_KEYS.animals, [])
    if (Array.isArray(raw)) {
      set({ animals: raw })
      return
    }

    const legacy = (raw as unknown as { state?: { animals?: Animal[] } })?.state?.animals
    if (Array.isArray(legacy)) {
      writeStorage(STORAGE_KEYS.animals, legacy)
      set({ animals: legacy })
      return
    }

    writeStorage(STORAGE_KEYS.animals, [])
    set({ animals: [] })
  },
  add: (a: Animal) => {
    const current = get().animals
    const next = [...current, a]
    set({ animals: next })
    writeStorage(STORAGE_KEYS.animals, next)
  },
  update: (id: string, patch: Partial<Animal>) => {
    const current = get().animals
    const next = current.map((it) => (it.id === id ? { ...it, ...patch } : it))
    set({ animals: next })
    writeStorage(STORAGE_KEYS.animals, next)
  },
  remove: (id: string) => {
    const current = get().animals
    const next = current.filter((it) => it.id !== id)
    set({ animals: next })
    writeStorage(STORAGE_KEYS.animals, next)
  },
}))

export default useAnimalsStore
