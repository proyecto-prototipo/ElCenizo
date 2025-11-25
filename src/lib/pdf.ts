import jsPDF from 'jspdf'
import { formatDate, formatMoney } from './formatters'
import { mergeSchemaMeta, readStorage } from './storage'
import { Contribution, LedgerEntry, Project, STORAGE_KEYS } from '../types/entities'

interface ProjectReportOptions {
  autoDownload?: boolean
  fileName?: string
  // Optional chart data: either a dataURL image or a CSS selector to capture
  chart?: {
    dataUrl?: string
    selector?: string
    // try html2canvas capture if selector provided
    captureWithHtml2Canvas?: boolean
  }
}

const LEFT_MARGIN = 14
const RIGHT_MARGIN = 196
const LINE_HEIGHT = 7

const isBrowser = () => typeof window !== 'undefined'

function ensureSpace(doc: jsPDF, cursor: number, reserve: number): number {
  if (cursor + reserve <= 280) {
    return cursor
  }
  doc.addPage()
  return 20
}

function drawTitle(doc: jsPDF, text: string, cursor: number) {
  doc.setFontSize(18)
  doc.setFont('helvetica', 'bold')
  doc.text(text, LEFT_MARGIN, cursor)
  doc.setFontSize(11)
  doc.setFont('helvetica', 'normal')
  return cursor + LINE_HEIGHT + 2
}

function drawKeyValue(doc: jsPDF, label: string, value: string, cursor: number) {
  doc.setFont('helvetica', 'bold')
  doc.text(`${label}:`, LEFT_MARGIN, cursor)
  doc.setFont('helvetica', 'normal')
  doc.text(value, LEFT_MARGIN + 38, cursor)
  return cursor + LINE_HEIGHT
}

function drawParagraph(doc: jsPDF, text: string, cursor: number, maxLines?: number) {
  const maxWidth = (doc.internal.pageSize.getWidth() || RIGHT_MARGIN) - LEFT_MARGIN * 2
  const lines = doc.splitTextToSize(text, maxWidth)
  let used = 0
  for (let i = 0; i < lines.length; i++) {
    if (maxLines && used >= maxLines) break
    doc.text(lines[i], LEFT_MARGIN, cursor)
    cursor += LINE_HEIGHT - 2
    used++
  }
  if (maxLines && lines.length > maxLines) {
    doc.text('... (texto truncado)', LEFT_MARGIN, cursor)
    cursor += LINE_HEIGHT
  }
  return cursor + 4
}

async function captureSelectorAsDataUrl(selector: string): Promise<string | null> {
  try {
    // dynamic import to avoid hard dependency at build time
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const html2canvas = await import('html2canvas')
    const el = document.querySelector(selector) as HTMLElement | null
    if (!el) return null
    const canvas = await (html2canvas.default || html2canvas)(el)
    return canvas.toDataURL('image/png')
  } catch (err) {
    console.warn('[pdf] html2canvas capture failed', err)
    return null
  }
}

function addImageToDoc(doc: jsPDF, dataUrl: string, cursor: number) {
  const pageWidth = doc.internal.pageSize.getWidth()
  const contentWidth = pageWidth - LEFT_MARGIN * 2
  // approximate height keeping aspect ratio: create an offscreen image
  const img = new Image()
  img.src = dataUrl
  // default height if not loaded synchronously
  const desiredWidth = contentWidth
  const desiredHeight = (img.height && img.width) ? (desiredWidth * (img.height / img.width)) : 80
  // ensure enough space
  if (cursor + desiredHeight > doc.internal.pageSize.getHeight() - 20) {
    doc.addPage()
    cursor = 20
  }
  doc.addImage(dataUrl, 'PNG', LEFT_MARGIN, cursor, desiredWidth, desiredHeight)
  return cursor + desiredHeight + 6
}

function safeFileName(project: Project): string {
  const base = project.titulo.replace(/[^a-z0-9]+/gi, '-').replace(/^-+|-+$/g, '').toLowerCase()
  return `reporte-${base || project.id}.pdf`
}

export async function generateProjectReport(
  projectId: string,
  options: ProjectReportOptions = {}
): Promise<Blob> {
  if (!isBrowser()) {
    throw new Error('La generación de PDF solo está disponible en el navegador')
  }

  const projects = readStorage<Project[]>(STORAGE_KEYS.projects, [])
  const project = projects.find((item) => item.id === projectId)

  if (!project) {
    throw new Error('Proyecto no encontrado')
  }

  const contributions = readStorage<Contribution[]>(STORAGE_KEYS.contributions, [])
    .filter((item) => item.proyectoId === projectId)
    .sort((a, b) => new Date(a.ts).getTime() - new Date(b.ts).getTime())

  const ledger = readStorage<LedgerEntry[]>(STORAGE_KEYS.ledger, [])
    .filter((entry) => entry.proyectoId === projectId)
    .sort((a, b) => new Date(a.ts).getTime() - new Date(b.ts).getTime())

  const doc = new jsPDF()
  let cursor = 24

  cursor = drawTitle(doc, 'Reporte del Proyecto', cursor)
  cursor = drawKeyValue(doc, 'Proyecto', `${project.titulo} (${project.id})`, cursor)
  cursor = drawKeyValue(doc, 'Estado', project.estado, cursor)
  cursor = drawKeyValue(doc, 'Meta', formatMoney(project.meta), cursor)
  cursor = drawKeyValue(doc, 'Recaudado', formatMoney(project.recaudado), cursor)
  const avance = project.meta > 0 ? Math.min(100, (project.recaudado / project.meta) * 100) : 0
  cursor = drawKeyValue(doc, 'Avance', `${avance.toFixed(1)}%`, cursor)
  cursor = drawKeyValue(doc, 'Periodo', `${formatDate(project.fechaInicio)} → ${formatDate(project.fechaFin)}`, cursor)

  cursor = ensureSpace(doc, cursor + LINE_HEIGHT, 14)
  doc.setFont('helvetica', 'bold')
  doc.text('Descripción', LEFT_MARGIN, cursor)
  doc.setFont('helvetica', 'normal')
  cursor += LINE_HEIGHT
  cursor = drawParagraph(doc, project.descripcion, cursor)

  // Optional chart rendering
  if (options.chart) {
    cursor = ensureSpace(doc, cursor + LINE_HEIGHT, 10)
    doc.setFont('helvetica', 'bold')
    doc.text('Gráfico', LEFT_MARGIN, cursor)
    doc.setFont('helvetica', 'normal')
    cursor += LINE_HEIGHT

    let dataUrl: string | null = null
    if (options.chart.dataUrl) dataUrl = options.chart.dataUrl
    else if (options.chart.selector && options.chart.captureWithHtml2Canvas) {
      dataUrl = await captureSelectorAsDataUrl(options.chart.selector)
    }

    if (dataUrl) {
      try {
        cursor = addImageToDoc(doc, dataUrl, cursor)
      } catch (err) {
        console.warn('[pdf] failed to add image to pdf', err)
      }
    }
  }

  if (contributions.length) {
    cursor = ensureSpace(doc, cursor + LINE_HEIGHT, 20)
    doc.setFont('helvetica', 'bold')
    doc.text('Aportes', LEFT_MARGIN, cursor)
    doc.setFont('helvetica', 'normal')
    cursor += LINE_HEIGHT

    contributions.forEach((item) => {
      cursor = ensureSpace(doc, cursor, LINE_HEIGHT * 2)
      doc.text(`• ${formatDate(item.ts, { dateStyle: 'medium', timeStyle: 'short' })}`, LEFT_MARGIN, cursor)
      doc.text(`${item.inversionista} — ${formatMoney(item.monto)}`, LEFT_MARGIN + 8, cursor + LINE_HEIGHT - 3)
      cursor += LINE_HEIGHT
    })
  } else {
    cursor = ensureSpace(doc, cursor + LINE_HEIGHT, 12)
    doc.setFont('helvetica', 'bold')
    doc.text('Aportes', LEFT_MARGIN, cursor)
    doc.setFont('helvetica', 'normal')
    cursor += LINE_HEIGHT
    doc.text('Sin aportes registrados.', LEFT_MARGIN, cursor)
    cursor += LINE_HEIGHT
  }

  if (ledger.length) {
    cursor = ensureSpace(doc, cursor + LINE_HEIGHT, 20)
    doc.setFont('helvetica', 'bold')
    doc.text('Ledger / Auditoría', LEFT_MARGIN, cursor)
    doc.setFont('helvetica', 'normal')
    cursor += LINE_HEIGHT

    ledger.forEach((entry) => {
      cursor = ensureSpace(doc, cursor, LINE_HEIGHT * 4)
      doc.text(`• ${formatDate(entry.ts, { dateStyle: 'medium', timeStyle: 'short' })}`, LEFT_MARGIN, cursor)
      cursor += LINE_HEIGHT - 2
      doc.text(`Evento: ${entry.evento}`, LEFT_MARGIN + 8, cursor)
      cursor += LINE_HEIGHT - 2
      doc.setFont('courier', 'normal')
      const hashPreview = `${entry.hash.slice(0, 20)}…`
      // break hash into chunks to avoid overflow
      const hashed = doc.splitTextToSize(entry.hash, (doc.internal.pageSize.getWidth() || RIGHT_MARGIN) - LEFT_MARGIN * 2)
      hashed.forEach((hLine: string) => {
        doc.text(hLine, LEFT_MARGIN + 8, cursor)
        cursor += LINE_HEIGHT - 2
      })
      doc.setFont('helvetica', 'normal')
      cursor += 2
    })
  }

  const { autoDownload = false, fileName } = options
  const finalName = fileName ?? safeFileName(project)

  mergeSchemaMeta({ lastPdfGeneratedAt: new Date().toISOString() })

  if (autoDownload) {
    doc.save(finalName)
  }

  return doc.output('blob')
}
