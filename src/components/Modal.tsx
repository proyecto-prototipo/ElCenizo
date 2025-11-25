import React from 'react'

export default function Modal({ title, open, onClose, children }: any) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40">
      <div className="max-w-lg rounded-2xl bg-white p-6 shadow-lg">
        <div className="flex items-center justify-between">
          <h4 className="text-lg font-semibold">{title}</h4>
          <button onClick={onClose} className="text-sm text-slate-500">Cerrar</button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  )
}
