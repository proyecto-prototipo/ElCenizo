import React from 'react'
import useRole from '../hooks/useRole'
import { UserRole } from '../types/entities'

const OPTIONS: { value: UserRole; label: string }[] = [
  { value: 'tecnico', label: 'Técnico' },
  { value: 'gestor', label: 'Gestor' },
  { value: 'inversionista', label: 'Inversionista' },
]

export default function RoleSelector() {
  const { role, setRole } = useRole()

  return (
    <div className="flex items-center gap-2">
      <label className="text-xs text-gray-600">Rol</label>
      <select
        aria-label="Selector de rol"
        value={role}
        onChange={(e) => setRole(e.target.value as UserRole)}
        className="border rounded px-2 py-1 text-sm"
      >
        {OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  )
}
