import React from 'react'
import { FiAlertTriangle, FiDroplet, FiMapPin, FiThermometer, FiTrendingUp } from 'react-icons/fi'
import KPICard from '../../shared/components/KPICard'
import LineChart from '../../shared/components/LineChart'
import { getKPIs, getSeries } from '../lib/kpis'
import LotesMap from '../components/LotesMap'

const alerts = [
  { id: 'AL-1001', tipo: 'Temperatura', descripcion: 'AN-0003 con fiebre (40.1°C)', severidad: 'Alta', ts: 'Hace 2 h' },
  { id: 'AL-1002', tipo: 'Actividad', descripcion: 'AN-0010 baja actividad 24 h', severidad: 'Media', ts: 'Hace 5 h' },
  { id: 'AL-1003', tipo: 'Producción', descripcion: 'Lote 2 por debajo del objetivo -8%', severidad: 'Media', ts: 'Hace 1 día' }
]

export default function DashboardProductivo() {
  const computed = getKPIs()
  const series = getSeries(7)

  const kpis = [
    {
      title: 'Cabezas monitoreadas',
      value: computed.total,
      subtitle: 'Monitoreo activo',
      trend: { value: '', positive: true },
      icon: <FiTrendingUp className="h-6 w-6" />
    },
    {
      title: 'Cobertura sanitaria',
      value: `${computed.pctVacunadas.toFixed(0)}%`,
      subtitle: 'Vacunación',
      trend: { value: '', positive: true },
      icon: <FiThermometer className="h-6 w-6" />
    },
    {
      title: 'Alertas activas',
      value: computed.alertCount,
      subtitle: 'Operativas',
      trend: { value: '', positive: false },
      icon: <FiAlertTriangle className="h-6 w-6" />
    },
    {
      title: 'Producción estimada',
      value: `${computed.prodEst} L/día`,
      subtitle: 'Estimación actual',
      trend: { value: '', positive: true },
      icon: <FiDroplet className="h-6 w-6" />
    }
  ]

  const data = {
    labels: series.labels,
    datasets: [
      {
        label: 'Producción (estimada)',
        data: series.dataset,
        borderColor: '#0ea5e9',
        backgroundColor: 'rgba(14,165,233,.15)',
        tension: 0.4,
        fill: true
      }
    ]
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900">Dashboard productivo</h2>
          <p className="text-sm text-slate-500">Seguimiento integrado de KPIs, sensores simulados y alertas operativas</p>
        </div>
        <div className="flex gap-3">
          <select className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-600 shadow-sm">
            <option>Todos los lotes</option>
            <option>Lote 1</option>
            <option>Lote 2</option>
          </select>
          <select className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-600 shadow-sm">
            <option>Últimos 30 días</option>
            <option>Últimos 7 días</option>
            <option>Últimos 90 días</option>
          </select>
        </div>
      </header>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {kpis.map(k => (
          <KPICard key={k.title} {...k} />
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">
          <header className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-900">Producción láctea · tendencia</h3>
            <span className="text-xs uppercase tracking-wide text-brand-600">Datos simulados</span>
          </header>
          <div className="mt-4">
            <LineChart data={data} />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Alertas recientes</h3>
          <ul className="mt-4 space-y-4">
            {alerts.map(alert => (
              <li key={alert.id} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-700">{alert.tipo}</span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      alert.severidad === 'Alta' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {alert.severidad}
                  </span>
                </div>
                <p className="mt-2 text-sm text-slate-600">{alert.descripcion}</p>
                <p className="mt-2 text-xs text-slate-400">{alert.ts} · #{alert.id}</p>
              </li>
            ))}
          </ul>
          <button className="mt-4 w-full rounded-xl border border-brand-200 px-4 py-2 text-sm font-semibold text-brand-600 transition hover:bg-brand-50">
            Ver historial de alertas
          </button>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <header className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-900">Mapa de lotes</h3>
            <FiMapPin className="h-5 w-5 text-brand-600" />
          </header>
          <div className="mt-4 h-64 rounded-xl">
            <LotesMap height={256} />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <header className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-900">Sensores destacados</h3>
            <span className="text-xs uppercase tracking-wide text-brand-600">Simulación</span>
          </header>
          <div className="mt-4 space-y-3 text-sm text-slate-600">
            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
              <span>Temperatura promedio</span>
              <span className="font-semibold text-slate-800">38.5°C</span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
              <span>Actividad promedio</span>
              <span className="font-semibold text-slate-800">0.72</span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
              <span>Rumia promedio</span>
              <span className="font-semibold text-slate-800">1.25</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
