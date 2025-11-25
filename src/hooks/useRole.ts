import useUserStore from '../store/userStore'
import { UserRole } from '../types/entities'

export function useRole() {
  const role = useUserStore((s) => s.role)
  const setRole = useUserStore((s) => s.setRole)

  function can(action: string): boolean {
    // Basic permission map
    const perms: Record<UserRole, string[]> = {
      tecnico: ['animals:crud', 'view:clima', 'view:alerts'],
      gestor: ['projects:crud', 'view:ledger', 'export:pdf'],
      inversionista: ['projects:view', 'contribute'],
    }

    const allowed = perms[role] ?? []
    return allowed.includes(action)
  }

  return { role, setRole, can }
}

export default useRole
