import { create } from 'zustand'
import { Project, STORAGE_KEYS } from '../types/entities'
import { readStorage, writeStorage } from '../lib/storage'

interface ProjectsState {
  projects: Project[]
  load: () => void
  add: (p: Project) => void
  update: (id: string, patch: Partial<Project>) => void
  remove: (id: string) => void
}

export const useProjectsStore = create<ProjectsState>((set, get) => ({
  projects: [],
  load: () => {
    const raw = readStorage<Project[]>(STORAGE_KEYS.projects, [])
    if (Array.isArray(raw)) {
      set({ projects: raw })
      return
    }

    const legacy = (raw as unknown as { state?: { projects?: Project[] } })?.state?.projects
    if (Array.isArray(legacy)) {
      writeStorage(STORAGE_KEYS.projects, legacy)
      set({ projects: legacy })
      return
    }

    writeStorage(STORAGE_KEYS.projects, [])
    set({ projects: [] })
  },
  add: (p: Project) => {
    const current = get().projects
    const next = [...current, p]
    set({ projects: next })
    writeStorage(STORAGE_KEYS.projects, next)
  },
  update: (id: string, patch: Partial<Project>) => {
    const current = get().projects
    const next = current.map((it) => (it.id === id ? { ...it, ...patch } : it))
    set({ projects: next })
    writeStorage(STORAGE_KEYS.projects, next)
  },
  remove: (id: string) => {
    const current = get().projects
    const next = current.filter((it) => it.id !== id)
    set({ projects: next })
    writeStorage(STORAGE_KEYS.projects, next)
  },
}))

export default useProjectsStore
