import React, { useEffect, useMemo, useState } from 'react'
import { FiPlus, FiSearch, FiEdit2, FiTrash2 } from 'react-icons/fi'
import useAnimalsStore from '../../../store/animalsStore'
import Modal from '../../../components/Modal'
import { validateAnimal } from '../../../lib/validators'
import { generateId } from '../../../lib/ids'

export default function AnimalList() {
  const { animals, load, add, update, remove } = useAnimalsStore()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<any | null>(null)
  const [search, setSearch] = useState('')
  const [loteFilter, setLoteFilter] = useState('todos')

  useEffect(() => {
    load()
  }, [load])

  function onQuickAdd() {
    const id = generateId('AN')
    add({ id, loteId: 'L-01', raza: 'Criollo', sexo: 'H', edadMeses: 12, pesoKg: 300, estadoSanitario: 'Bueno' })
  }

  function onEdit(an: any) {
    setEditing(an)
    setOpen(true)
  }

  function onDelete(an: any) {
    if (!confirm(`Eliminar ${an.id}? Esta acción es irreversible.`)) return
    remove(an.id)
  }

  const filtered = useMemo(() => {
    return animals.filter((a) => {
      const matchesSearch = [a.id, a.raza, a.estadoSanitario].some((text) => text.toLowerCase().includes(search.toLowerCase()))
      const matchesLote = loteFilter === 'todos' ? true : a.loteId === loteFilter
      return matchesSearch && matchesLote
    })
  }, [animals, search, loteFilter])

  function onSave(form: any) {
    const { data, errors, isValid } = validateAnimal(form)
    if (!isValid || !data) {
      alert('Errores: ' + errors.map((e) => e.message).join(', '))
      return
    }

    if (editing) {
      update(editing.id, data)
    } else {
      const id = data.id ?? generateId('AN')
      add({ ...data, id })
    }

    setOpen(false)
    setEditing(null)
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900">Inventario de animales</h2>
          <p className="text-sm text-slate-500">Gestiona fichas y estado sanitario por lote</p>
        </div>
        <div className="flex gap-3">
          <button onClick={onQuickAdd} className="flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700">
            <FiPlus className="h-4 w-4" />
            Registro rápido (demo)
          </button>
          <button onClick={() => { setEditing(null); setOpen(true) }} className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-600 shadow-sm">Crear</button>
        </div>
      </header>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4">
              <FiSearch className="h-4 w-4 text-slate-400" />
              <input placeholder="Buscar por ID, raza o estado" value={search} onChange={(e) => setSearch(e.target.value)} className="w-56 border-0 bg-transparent py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none" />
            </div>
            <div className="flex gap-3">
              <select value={loteFilter} onChange={(e) => setLoteFilter(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-600 shadow-sm">
                <option value="todos">Todos los lotes</option>
                <option value="L-01">Lote 1</option>
                <option value="L-02">Lote 2</option>
              </select>
            </div>
          </div>

          <div className="mt-6 overflow-hidden rounded-2xl border border-slate-100">
            <table className="min-w-full divide-y divide-slate-100 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Raza</th>
                  <th className="px-4 py-3">Edad</th>
                  <th className="px-4 py-3">Peso</th>
                  <th className="px-4 py-3">Estado sanitario</th>
                  <th className="px-4 py-3">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white text-slate-700">
                {filtered.map((animal) => (
                  <tr key={animal.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-slate-900">{animal.id}</td>
                    <td className="px-4 py-3">{animal.raza}</td>
                    <td className="px-4 py-3">{animal.edadMeses} meses</td>
                    <td className="px-4 py-3">{animal.pesoKg} kg</td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">{animal.estadoSanitario}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => onEdit(animal)} className="rounded px-2 py-1 text-sm text-slate-600 border"> <FiEdit2 /> </button>
                        <button onClick={() => onDelete(animal)} className="rounded px-2 py-1 text-sm text-rose-600 border"> <FiTrash2 /> </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 ? <div className="py-10 text-center text-sm text-slate-500">Sin registros con los filtros aplicados.</div> : null}
          </div>
        </div>

        <aside className="rounded-2xl border border-dashed border-brand-200 bg-brand-50/40 p-6 text-sm text-brand-700 shadow-inner">
          <h3 className="text-base font-semibold text-brand-800">Workflow próximo</h3>
          <p className="mt-2 text-brand-700">Aquí vivirá el formulario completo (modal) para crear/editar animales con validaciones y sincronización en LocalStorage.</p>
        </aside>
      </section>

      <Modal title={editing ? `Editar ${editing.id}` : 'Crear animal'} open={open} onClose={() => setOpen(false)}>
        <AnimalForm initial={editing} onCancel={() => { setOpen(false); setEditing(null) }} onSave={onSave} />
      </Modal>
    </div>
  )
}

function AnimalForm({ initial, onSave, onCancel }: any) {
  const [form, setForm] = useState({ id: initial?.id ?? '', loteId: initial?.loteId ?? 'L-01', raza: initial?.raza ?? '', sexo: initial?.sexo ?? 'H', edadMeses: initial?.edadMeses ?? 0, pesoKg: initial?.pesoKg ?? 0, estadoSanitario: initial?.estadoSanitario ?? '' })

  function change(field: string, value: any) {
    setForm((s: any) => ({ ...s, [field]: value }))
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm text-slate-600">ID</label>
        <input value={form.id} onChange={(e) => change('id', e.target.value)} className="w-full rounded border px-3 py-2" />
      </div>
      <div>
        <label className="block text-sm text-slate-600">Raza</label>
        <input value={form.raza} onChange={(e) => change('raza', e.target.value)} className="w-full rounded border px-3 py-2" />
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="block text-sm text-slate-600">Edad (meses)</label>
          <input type="number" value={form.edadMeses} onChange={(e) => change('edadMeses', Number(e.target.value))} className="w-full rounded border px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm text-slate-600">Peso (kg)</label>
          <input type="number" value={form.pesoKg} onChange={(e) => change('pesoKg', Number(e.target.value))} className="w-full rounded border px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm text-slate-600">Sexo</label>
          <select value={form.sexo} onChange={(e) => change('sexo', e.target.value)} className="w-full rounded border px-3 py-2">
            <option value="H">H</option>
            <option value="M">M</option>
          </select>
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <button onClick={onCancel} className="rounded border px-4 py-2 text-sm">Cancelar</button>
        <button onClick={() => onSave(form)} className="rounded bg-brand-600 px-4 py-2 text-sm text-white">Guardar</button>
      </div>
    </div>
  )
}
