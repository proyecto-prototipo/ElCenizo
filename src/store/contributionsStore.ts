import { create } from 'zustand'
import { Contribution, STORAGE_KEYS } from '../types/entities'
import { readStorage, writeStorage } from '../lib/storage'

interface ContributionsState {
  contributions: Contribution[]
  load: () => void
  add: (c: Contribution) => void
  listForProject: (projectId: string) => Contribution[]
}

export const useContributionsStore = create<ContributionsState>((set, get) => ({
  contributions: [],
  load: () => {
    const raw = readStorage<Contribution[]>(STORAGE_KEYS.contributions, [])
    if (Array.isArray(raw)) {
      set({ contributions: raw })
      return
    }

    const legacy = (raw as unknown as { state?: { contributions?: Contribution[] } })?.state?.contributions
    if (Array.isArray(legacy)) {
      writeStorage(STORAGE_KEYS.contributions, legacy)
      set({ contributions: legacy })
      return
    }

    writeStorage(STORAGE_KEYS.contributions, [])
    set({ contributions: [] })
  },
  add: (c: Contribution) => {
    const current = get().contributions
    const next = [...current, c]
    set({ contributions: next })
    writeStorage(STORAGE_KEYS.contributions, next)
  },
  listForProject: (projectId: string) => {
    return get().contributions.filter((c) => c.proyectoId === projectId)
  },
}))

export default useContributionsStore
