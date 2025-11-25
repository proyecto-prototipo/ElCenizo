import create from 'zustand'
import { persist } from 'zustand/middleware'
import { UserRole, STORAGE_KEYS } from '../types/entities'

interface UserState {
  role: UserRole
  setRole: (r: UserRole) => void
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      role: 'tecnico',
      setRole: (r: UserRole) => set({ role: r }),
    }),
    {
      name: STORAGE_KEYS.role,
      partialize: (state) => ({ role: state.role }),
    }
  )
)

export default useUserStore
