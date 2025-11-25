import create from 'zustand'

type UserState = { role: 'tecnico' | 'gestor' | 'inversionista'; setRole: (r: UserState['role']) => void }

export const useUserStore = create<UserState>(set => ({ role: 'tecnico', setRole: r => set({ role: r }) }))
