import React, { useState } from 'react'
import { v4 as uuidv4 } from 'uuid'

export default function AporteForm({ proyectoId, onAporte }: any) {
  const [monto, setMonto] = useState<number>(0)
  const [nombre, setNombre] = useState('')
  const [email, setEmail] = useState('')

  function submit(e:any) {
    e.preventDefault()
    if (!monto || monto <= 0) return alert('Monto inválido')
    const aporte = { proyectoId, id: 'CT-' + uuidv4().slice(0,8), ts: new Date().toISOString(), inversionista: nombre || 'Anon', monto }
    onAporte(aporte)
    setMonto(0); setNombre(''); setEmail('')
  }

  return (
    <form onSubmit={submit}>
      <div className="mb-2">
        <label className="block text-sm">Nombre</label>
        <input value={nombre} onChange={e=>setNombre(e.target.value)} className="border p-2 w-full" />
      </div>
      <div className="mb-2">
        <label className="block text-sm">Email</label>
        <input value={email} onChange={e=>setEmail(e.target.value)} className="border p-2 w-full" />
      </div>
      <div className="mb-2">
        <label className="block text-sm">Monto</label>
        <input type="number" value={monto} onChange={e=>setMonto(Number(e.target.value))} className="border p-2 w-full" />
      </div>
      <button className="bg-blue-600 text-white px-3 py-2 rounded">Aportar</button>
    </form>
  )
}
