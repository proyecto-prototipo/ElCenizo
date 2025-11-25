import React from 'react'
import { UserRole } from '../types/entities'
import useRole from '../hooks/useRole'

interface Props {
  anyOf?: UserRole[]
  allOf?: UserRole[]
  children: React.ReactNode
  fallback?: React.ReactNode
}

export function RequireRole({ anyOf, allOf, children, fallback = null }: Props) {
  const { role } = useRole()

  if (anyOf && anyOf.length) {
    if (anyOf.includes(role)) return <>{children}</>
    return <>{fallback}</>
  }

  if (allOf && allOf.length) {
    if (allOf.every((r) => r === role)) return <>{children}</>
    return <>{fallback}</>
  }

  return <>{children}</>
}

export default RequireRole
