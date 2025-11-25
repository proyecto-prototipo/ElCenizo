import React, { useMemo } from 'react'
import { FiCloud, FiDroplet, FiTrendingUp, FiShield } from 'react-icons/fi'
import { formatNumber, formatDate } from '../../../lib/formatters'
import { readStorage } from '../../../lib/storage'
import { ClimateRecord, STORAGE_KEYS } from '../../../types/entities'

export default function ClimaDashboard() {
  const records = readStorage<ClimateRecord[]>(STORAGE_KEYS.climate, [])

  // Defensive check: ensure records is an array
  const safeRecords = Array.isArray(records) ? records : []

  const totals = useMemo(() => {
    return safeRecords.reduce(
      (acc, rec) => {
        // Defensive check: ensure record has expected properties
        if (!rec) return acc

        acc.agua += Number(rec.aguaM3) || 0
        acc.alimento += Number(rec.alimentoKg) || 0
        acc.emisiones += Number(rec.emisionesCO2eKg) || 0
        acc.perdidas += Number(rec.perdidasEvitadasKg) || 0
        return acc
      },
      { agua: 0, alimento: 0, emisiones: 0, perdidas: 0 }
    )
  }, [safeRecords])

  const divisor = safeRecords.length || 1

  const metrics = [
    {
      label: 'Consumo hídrico promedio',
      value: safeRecords.length
        ? `${formatNumber(totals.agua / divisor, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} m³/día`
        : '—',
      icon: <FiDroplet className="h-6 w-6" />,
    },
    {
      label: 'Alimento suministrado',
      value: `${formatNumber(totals.alimento, { minimumFractionDigits: 0 })} kg`,
      icon: <FiTrendingUp className="h-6 w-6" />,
    },
    {
      label: 'Emisiones CO₂e estimadas',
      value: `${formatNumber(totals.emisiones, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kg`,
      icon: <FiCloud className="h-6 w-6" />,
    },
    {
      label: 'Pérdidas evitadas',
      value: `${formatNumber(totals.perdidas, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kg`,
      icon: <FiShield className="h-6 w-6" />,
    },
  ]

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900">Panel climático</h2>
          <p className="text-sm text-slate-500">Indicadores de clima simulados para apoyar decisiones productivas.</p>
        </div>
      </header>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <article key={metric.label} className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="rounded-xl bg-brand-50 p-3 text-brand-600">
              {metric.icon}
            </div>
            <div>
              <p className="text-sm text-slate-500">{metric.label}</p>
              <p className="text-xl font-semibold text-slate-900">{metric.value}</p>
            </div>
          </article>
        ))}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-900">Registros recientes</h3>
        <table className="mt-4 w-full text-sm text-slate-600">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Fecha</th>
              <th className="px-4 py-3">Lote</th>
              <th className="px-4 py-3">Agua (m³)</th>
              <th className="px-4 py-3">Alimento (kg)</th>
              <th className="px-4 py-3">Emisiones CO₂e (kg)</th>
              <th className="px-4 py-3">Pérdidas evitadas (kg)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {safeRecords.slice(-20).reverse().map((rec, idx) => (
              <tr key={`${rec.loteId || 'unknown'}-${rec.fecha || 'no-date'}-${idx}`} className="hover:bg-slate-50">
                <td className="px-4 py-3">{formatDate(rec.fecha, { dateStyle: 'medium' })}</td>
                <td className="px-4 py-3">{rec.loteId}</td>
                <td className="px-4 py-3">{formatNumber(rec.aguaM3, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</td>
                <td className="px-4 py-3">{formatNumber(rec.alimentoKg, { minimumFractionDigits: 0 })}</td>
                <td className="px-4 py-3">{formatNumber(rec.emisionesCO2eKg, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</td>
                <td className="px-4 py-3">{formatNumber(rec.perdidasEvitadasKg, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</td>
              </tr>
            ))}
            {safeRecords.length === 0 && (
              <tr>
                <td className="px-4 py-6 text-center text-slate-400" colSpan={6}>
                  Sin registros climáticos disponibles.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </div>
  )
}
