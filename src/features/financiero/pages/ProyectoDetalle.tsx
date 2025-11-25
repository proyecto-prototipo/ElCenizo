import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import AporteForm from '../components/AporteForm'
import useContributionsStore from '../../../store/contributionsStore'
import useProjectsStore from '../../../store/projectsStore'
import useLedgerStore from '../../../store/ledgerStore'
import { generateProjectReport } from '../../../lib/pdf'


export default function ProyectoDetalle() {
  const { id } = useParams()
  const [project, setProject] = useState<any>(null)
  const [ledgerView, setLedgerView] = useState<any[]>([])

  const contributions = useContributionsStore((s) => s.contributions)
  const loadContribs = useContributionsStore((s) => s.load)
  const addContrib = useContributionsStore((s) => s.add)

  const projects = useProjectsStore((s) => s.projects)
  const loadProjects = useProjectsStore((s) => s.load)
  const updateProject = useProjectsStore((s) => s.update)

  const ledger = useLedgerStore((s) => s.ledger)
  const loadLedger = useLedgerStore((s) => s.load)
  const append = useLedgerStore((s) => s.append)

  useEffect(() => {
    loadContribs()
    loadProjects()
    loadLedger()
  }, [])

  useEffect(() => {
    const p = projects.find((p:any) => p.id === id)
    setProject(p || null)
  }, [projects, id])

  useEffect(() => {
    setLedgerView(ledger || [])
  }, [ledger])

  function onNewAporte(aporte:any) {
    // persist contribution via store
    addContrib(aporte)

    // append ledger block
    append({ proyectoId: aporte.proyectoId, evento: 'APORTE', refId: aporte.id, ts: aporte.ts })

    // update project recaudado
    const p = projects.find((p:any) => p.id === aporte.proyectoId)
    if (p) {
      updateProject(p.id, { recaudado: (p.recaudado || 0) + aporte.monto })
    }
  }

  function exportPDF() {
    if (!project) return
    generateProjectReport(project.id, { autoDownload: true }).catch((err) => {
      // eslint-disable-next-line no-console
      console.error('[exportPDF] error', err)
      alert('Error al generar PDF: ' + err.message)
    })
  }

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">Detalle del Proyecto {id}</h2>
      {project ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white p-4 shadow rounded">
            <h3 className="font-semibold">{project.titulo}</h3>
            <p className="text-sm text-gray-600">{project.descripcion}</p>
            <div className="mt-4">Recaudado: {project.recaudado} / {project.meta}</div>
          </div>
          <div className="bg-white p-4 shadow rounded">
            <AporteForm proyectoId={project.id} onAporte={onNewAporte} />
          </div>
          <div className="col-span-1 md:col-span-2 bg-white p-4 shadow rounded">
            <h4 className="font-semibold mb-2">Ledger</h4>
            <div className="mb-2"><button onClick={exportPDF} className="bg-indigo-600 text-white px-3 py-1 rounded">Exportar PDF</button></div>
            <table className="w-full text-left">
              <thead>
                <tr><th>ID</th><th>Evento</th><th>TS</th><th>PrevHash</th><th>Hash</th></tr>
              </thead>
              <tbody>
                {ledgerView.filter(l => l.proyectoId === project.id).map((l,i) => (
                  <tr key={i}><td>{l.refId}</td><td>{l.evento}</td><td>{l.ts}</td><td className="text-xs break-all">{l.prevHash}</td><td className="text-xs break-all">{l.hash}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div>Proyecto no encontrado</div>
      )}
    </div>
  )
}
