import React from 'react'
import { useNavigate } from 'react-router-dom'

export default function NavLinkCompat({ to, children, className }: any) {
  const navigate = useNavigate()
  function onClick(e: React.MouseEvent) {
    e.preventDefault()
    // ensure string path
    const path = typeof to === 'string' ? to : (to && to.pathname) || '/'
    navigate(path)
  }

  return (
    // eslint-disable-next-line jsx-a11y/anchor-is-valid
    <a href={`#${to}`} onClick={onClick} className={className}>
      {children}
    </a>
  )
}
