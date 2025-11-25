import React from 'react'
import { Link } from 'react-router-dom'
import { FiActivity, FiCloud, FiDollarSign, FiTrendingUp } from 'react-icons/fi'

const modules = [
  {
    title: 'Productivo',
    description: 'Monitorea KPIs del hato, sensores simulados y alertas tempranas.',
    icon: <FiTrendingUp className="text-brand-600 text-2xl" />,
    to: '/productivo'
  },
  {
    title: 'Animales',
    description: 'Gestiona el inventario, registros sanitarios y lotes.',
    icon: <FiActivity className="text-brand-600 text-2xl" />,
    to: '/productivo/animales'
  },
  {
    title: 'Financiero',
    description: 'Crea campañas de crowdfunding y da trazabilidad a los aportes.',
    icon: <FiDollarSign className="text-brand-600 text-2xl" />,
    to: '/financiero'
  },
  {
    title: 'Clima',
    description: 'Analiza indicadores de impacto hídrico y emisiones por lote.',
    icon: <FiCloud className="text-brand-600 text-2xl" />,
    to: '/clima'
  }
]

export default function Home() {
  return (
    <div className="space-y-10">
      <section className="rounded-3xl bg-gradient-to-r from-brand-600 via-brand-500 to-emerald-500 text-white p-10 shadow-lg">
        <div className="max-w-3xl space-y-4">
          <span className="uppercase tracking-wider text-sm text-brand-100">Prototipo AgroGanado 360</span>
          <h1 className="text-4xl font-semibold leading-tight">Producción y financiamiento ganadero integrado con trazabilidad climática</h1>
          <p className="text-brand-100 text-lg">
            Este prototipo SPA demuestra el flujo de punta a punta: registro, monitoreo, crowdfunding simulado y reportes ambientales.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/productivo" className="bg-white text-brand-700 font-semibold px-5 py-2 rounded-full shadow-sm hover:-translate-y-[1px] transition">
              Ir al dashboard productivo
            </Link>
            <Link to="/financiero" className="border border-white/70 text-white px-5 py-2 rounded-full hover:bg-white/10 transition">
              Explorar campañas financieras
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {modules.map(module => (
            <Link
              key={module.title}
            to={module.to}
            className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="flex items-start gap-4">
              <div className="rounded-xl bg-brand-50 p-3 ring-1 ring-brand-100">
                {module.icon}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-slate-900 group-hover:text-brand-700">{module.title}</h3>
                <p className="mt-1 text-sm text-slate-600">{module.description}</p>
                <span className="mt-3 inline-flex items-center text-sm font-medium text-brand-600">
                  Ir al módulo
                  <svg className="ml-1 h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </span>
              </div>
            </div>
          </Link>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <h4 className="text-sm font-semibold uppercase tracking-wide text-brand-600">KPIs destacados</h4>
          <ul className="mt-4 space-y-3 text-sm text-slate-600">
            <li>✓ 86% del hato vacunado en los últimos 30 días.</li>
            <li>✓ 3 alertas activas con seguimiento técnico.</li>
            <li>✓ Lote 1 con sensores activos y sin anomalías críticas.</li>
          </ul>
        </div>
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <h4 className="text-sm font-semibold uppercase tracking-wide text-brand-600">Situación financiera</h4>
          <p className="mt-4 text-sm text-slate-600">Crowdfunding simulado con aportes y ledger hash local.</p>
          <div className="mt-6 space-y-3 text-sm text-slate-600">
            <div className="flex items-center justify-between">
              <span>Meta alcanzada</span>
              <span className="font-semibold text-brand-700">42%</span>
            </div>
            <div className="flex overflow-hidden rounded-full bg-slate-100">
              <div className="h-2 w-[42%] bg-brand-500" aria-hidden="true" />
            </div>
          </div>
        </div>
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <h4 className="text-sm font-semibold uppercase tracking-wide text-brand-600">Impacto climático</h4>
          <p className="mt-4 text-sm text-slate-600">
            Monitorea consumo de agua, emisiones CO₂e y prácticas sostenibles por lote.
          </p>
          <div className="mt-6 space-y-2 text-sm text-slate-600">
            <div className="flex items-center justify-between"><span>Consumo hídrico</span><span>5.2 m³/día</span></div>
            <div className="flex items-center justify-between"><span>Emisiones estimadas</span><span>18.4 kg CO₂e</span></div>
            <div className="flex items-center justify-between"><span>Pérdidas evitadas</span><span>2.5 kg</span></div>
          </div>
        </div>
      </section>
    </div>
  )
}
