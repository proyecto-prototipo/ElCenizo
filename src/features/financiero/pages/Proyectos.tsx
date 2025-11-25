import React, { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiDownloadCloud, FiExternalLink, FiFilter, FiTarget, FiPlus } from 'react-icons/fi'
import useProjectsStore from '../../../store/projectsStore'
import { generateProjectReport } from '../../../lib/pdf'
import Modal from '../../../components/Modal'
import { validateProject } from '../../../lib/validators'
import { generateId } from '../../../lib/ids'

export default function Proyectos() {
  const { projects, load, add } = useProjectsStore()
  const [estado, setEstado] = useState('todos')
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)

  useEffect(() => {
    load()
  }, [load])

  const filtered = useMemo(() => {
    return projects.filter((p) => {
      const matchEstado = estado === 'todos' ? true : p.estado === estado
      const matchSearch = [p.titulo, p.descripcion].some((text) => text?.toLowerCase().includes(search.toLowerCase()))
      return matchEstado && matchSearch
    })
  }, [projects, estado, search])

  function exportPDF(p: any) {
    generateProjectReport(p.id, { autoDownload: true }).catch((err) => {
      // eslint-disable-next-line no-console
      console.error('[exportPDF] error', err)
      alert('Error al generar PDF: ' + err.message)
    })
  }

  function onCreate(form: any) {
    const { data, errors, isValid } = validateProject(form)
    if (!isValid || !data) {
      alert('Errores: ' + errors.map((e) => e.message).join(', '))
      return
    }

    const id = generateId('PR')
    const project = { id, ...data, recaudado: 0, estado: 'En curso' }
    add(project)
    setOpen(false)
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900">Campañas de financiamiento</h2>
          <p className="text-sm text-slate-500">Simulación de crowdfunding con ledger hash local</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-600 shadow-sm">
            <FiFilter className="h-4 w-4 text-slate-400" />
            <select value={estado} onChange={(e) => setEstado(e.target.value)} className="border-none bg-transparent focus:outline-none">
              <option value="todos">Todos los estados</option>
              <option value="En curso">En curso</option>
              <option value="Financiado">Financiado</option>
              <option value="Cerrado">Cerrado</option>
            </select>
          </div>
          <input placeholder="Buscar por título o descripción" value={search} onChange={(e) => setSearch(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-600 shadow-sm" />
          <button onClick={() => setOpen(true)} className="rounded-xl border border-brand-200 bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700 shadow-sm">Nuevo proyecto</button>
        </div>
      </header>

      <section className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
        {filtered.map((project: any) => {
          const progress = project.meta ? Math.min(100, Math.round((project.recaudado / project.meta) * 100)) : 0
          return (
            <article key={project.id} className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-[2px] hover:shadow-lg">
              <header className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wide text-brand-600">Proyecto #{project.id}</div>
                  <h3 className="mt-1 text-lg font-semibold text-slate-900">{project.titulo}</h3>
                  <p className="mt-2 line-clamp-3 text-sm text-slate-500">{project.descripcion}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-medium ${project.estado === 'En curso' ? 'bg-amber-50 text-amber-700' : project.estado === 'Financiado' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>{project.estado}</span>
              </header>

              <div className="mt-4 space-y-3 text-sm text-slate-600">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-slate-500"><FiTarget className="h-4 w-4" /> Meta</span>
                  <span className="font-semibold text-slate-900">S/ {project.meta.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Aportado</span>
                  <span className="font-semibold text-brand-700">S/ {project.recaudado.toLocaleString()} ({progress}%)</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-brand-500" style={{ width: `${progress}%` }} />
                </div>
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Inicio: {project.fechaInicio ?? '—'}</span>
                  <span>Fin: {project.fechaFin ?? '—'}</span>
                </div>
              </div>

              <footer className="mt-6 flex flex-wrap items-center gap-3 text-sm">
                <button onClick={() => exportPDF(project)} className="flex items-center gap-2 rounded-xl border border-brand-200 px-4 py-2 text-brand-600 transition hover:bg-brand-50"><FiDownloadCloud className="h-4 w-4" />Resumen PDF</button>
                <Link to={`/financiero/proyecto/${project.id}`} className="flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 font-semibold text-white shadow-sm transition hover:bg-brand-700"><FiExternalLink className="h-4 w-4" />Ver detalle + ledger</Link>
              </footer>
            </article>
          )
        })}
        {filtered.length === 0 ? <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">No hay proyectos que coincidan con el filtro seleccionado.</div> : null}
      </section>

      <Modal title="Crear proyecto" open={open} onClose={() => setOpen(false)}>
        <ProjectForm onCancel={() => setOpen(false)} onSave={onCreate} />
      </Modal>
    </div>
  )
}

function ProjectForm({ onCancel, onSave }: any) {
  const [form, setForm] = useState({ titulo: '', descripcion: '', loteId: '', meta: 0, fechaInicio: '', fechaFin: '' })

  function change(field: string, value: any) {
    setForm((s) => ({ ...s, [field]: value }))
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm text-slate-600">Título</label>
        <input value={form.titulo} onChange={(e) => change('titulo', e.target.value)} className="w-full rounded border px-3 py-2" />
      </div>
      <div>
        <label className="block text-sm text-slate-600">Descripción</label>
        <textarea value={form.descripcion} onChange={(e) => change('descripcion', e.target.value)} className="w-full rounded border px-3 py-2" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm text-slate-600">Meta (S/)</label>
          <input type="number" value={form.meta} onChange={(e) => change('meta', Number(e.target.value))} className="w-full rounded border px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm text-slate-600">Lote objetivo</label>
          <input value={form.loteId} onChange={(e) => change('loteId', e.target.value)} className="w-full rounded border px-3 py-2" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm text-slate-600">Inicio</label>
          <input type="date" value={form.fechaInicio} onChange={(e) => change('fechaInicio', e.target.value)} className="w-full rounded border px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm text-slate-600">Fin</label>
          <input type="date" value={form.fechaFin} onChange={(e) => change('fechaFin', e.target.value)} className="w-full rounded border px-3 py-2" />
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <button onClick={onCancel} className="rounded border px-4 py-2 text-sm">Cancelar</button>
        <button onClick={() => onSave(form)} className="rounded bg-brand-600 px-4 py-2 text-sm text-white">Crear</button>
      </div>
    </div>
  )
}
