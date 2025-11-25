import React, { ReactNode } from 'react'

type Props = {
  title: string
  value: string | number
  subtitle?: string
  trend?: { value: string; positive?: boolean }
  icon?: ReactNode
}

export default function KPICard({ title, value, subtitle, trend, icon }: Props) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-[2px] hover:shadow-lg">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{title}</p>
          <p className="mt-2 text-3xl font-semibold text-slate-900">{value}</p>
          {subtitle ? <p className="mt-1 text-sm text-slate-500">{subtitle}</p> : null}
        </div>
        {icon ? <div className="rounded-xl bg-brand-50 p-3 text-brand-600">{icon}</div> : null}
      </div>
      {trend ? (
        <div className="mt-4 flex items-center gap-2 text-sm">
          <span className={trend.positive === false ? 'text-rose-600' : 'text-emerald-600'}>{trend.value}</span>
          <span className="text-slate-500">vs periodo anterior</span>
        </div>
      ) : null}
    </div>
  )
}
