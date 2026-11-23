import { leerArchivoOptimizado } from './adjuntoOptimizer'
import { Expediente, HistoryEntry } from '../types'

export const getSupportedDocumentMimeType = (file: File): string | null => {
  const extension = file.name.split('.').pop()?.toLowerCase()
  const mimeTypes: Record<string, string> = {
    pdf: 'application/pdf',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png'
  }
  const expectedMimeType = extension ? mimeTypes[extension] : undefined

  if (!expectedMimeType || (file.type && file.type !== expectedMimeType)) {
    return null
  }

  return expectedMimeType
}

export const getRemitenteNombre = (item: Expediente) =>
  item.remitenteNombre || ''

export const getAreaDestino = (item: Expediente) =>
  item.areaDestino || item.entregadoA || item.area || 'Pendiente de asignación'

export const formatNroExp = (
  nroExp: string,
  esDuplicado = false,
  fechaExpediente?: string
) => {
  const valor = String(nroExp || '').trim()
  if (!valor) return ''

  const coincidenciasAnio = [...valor.matchAll(/(?:19|20)\d{2}/g)]
  const anioFinal = valor.match(/(?:^|[-\s])((?:19|20)\d{2})$/)
  let secuencia: string

  if (anioFinal) {
    const antesDelAnio = valor.slice(0, anioFinal.index).match(/(\d+)\D*$/)
    secuencia = antesDelAnio?.[1] || ''
  } else {
    secuencia = valor.match(/(\d+)\s*$/)?.[1] || ''
  }

  const fechaParseada = fechaExpediente ? parseDate(fechaExpediente) : null
  const anio = fechaParseada
    ? fechaParseada.getFullYear()
    : anioFinal?.[1] ||
      coincidenciasAnio[coincidenciasAnio.length - 1]?.[0] ||
      new Date().getFullYear()
  const numero = secuencia.replace(/^0+(?=\d)/, '') || '0'

  return `${numero}-${anio}${esDuplicado ? ' *' : ''}`
}

export const createInitialHistory = (item: Expediente): HistoryEntry[] => [
  {
    fechaHora: item.fechaIngreso || 'Fecha pendiente',
    fechaIngreso: item.fechaIngreso || 'Fecha pendiente',
    areaOrigen: 'Dirección General',
    areaDestino: getAreaDestino(item),
    accion: item.requiereGestion ? 'Pendiente' : 'Solo registro',
    observacion: item.requiereGestion
      ? 'Expediente recibido y pendiente de asignación.'
      : 'Expediente registrado sin requerir seguimiento o gestión.',
    responsable: item.usuarioRegistro || 'Responsable no registrado'
  },
  ...(item.estado !== 'Pendiente' ? [{
    fechaHora: item.fechaHoraRecepcion || item.fechaIngreso || 'Fecha pendiente',
    fechaSalida: item.fechaHoraRecepcion || item.fechaIngreso || 'Fecha pendiente',
    fechaIngreso: item.fechaHoraRecepcion || item.fechaIngreso || 'Fecha pendiente',
    areaOrigen: item.usuarioRegistro?.split(' - ')[1]?.trim() || 'Dirección General',
    areaDestino: getAreaDestino(item),
    accion: 'Derivado para atención',
    observacion: 'Expediente enviado al área responsable para su revisión.',
    responsable: item.usuarioRegistro || 'Responsable no registrado'
  }] : []),
  ...(['Atendido', 'Archivado'].includes(item.estado) ? [{
    fechaHora: item.fechaHoraRecepcion || item.fechaIngreso || 'Fecha pendiente',
    fechaSalida: item.fechaHoraRecepcion || item.fechaIngreso || 'Fecha pendiente',
    areaOrigen: getAreaDestino(item),
    areaDestino: 'Dirección General',
    accion: item.estado === 'Archivado' ? 'Archivado' : 'Atendido',
    observacion: item.estado === 'Archivado' ? 'Expediente archivado luego de su atención.' : 'La oficina responsable registró la atención del expediente.',
    responsable: item.usuarioRegistro || 'Responsable no registrado'
  }] : [])
]

export const normalizeExpediente = (item: Expediente): Expediente => {
  return {
    ...item,
    requiereGestion: item.requiereGestion !== false,
    remitenteNombre: item.remitenteNombre || '',
    areaDestino: item.areaDestino || item.entregadoA || item.area || '',
    historial: item.historial?.length ? item.historial : createInitialHistory(item)
  }
}
export const parseDate = (value: string): Date | null => {
  if (!value) return null
  const clean = value.trim()

  // ISO con timezone explícito (Z, ±HH:MM, ±HHMM) → parser nativo
  if (/^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})$/.test(clean)) {
    const d = new Date(clean)
    return isNaN(d.getTime()) ? null : d
  }

  // AAAA-MM-DD[ T HH:MM[:SS[.mmm]]] sin timezone → hora local
  const iso = clean.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?)?$/)
  if (iso) {
    const [, y, m, d, h, mi, s] = iso
    const date = new Date(+y, +m - 1, +d, h ? +h : 0, mi ? +mi : 0, s ? +s : 0)
    if (date.getFullYear() !== +y || date.getMonth() !== +m - 1 || date.getDate() !== +d) return null
    return date
  }

  // DD/MM/AAAA[ HH:MM[:SS]] → hora local
  const dmy = clean.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/)
  if (dmy) {
    const [, d, m, y, h, mi, s] = dmy
    const date = new Date(+y, +m - 1, +d, h ? +h : 0, mi ? +mi : 0, s ? +s : 0)
    if (date.getFullYear() !== +y || date.getMonth() !== +m - 1 || date.getDate() !== +d) return null
    return date
  }

  return null
}
export const formatDate = (value: string) => {
  const date = parseDate(value)
  if (!date) return value.trim()
  const d = String(date.getDate()).padStart(2, '0')
  const m = String(date.getMonth() + 1).padStart(2, '0')
  return `${d}/${m}/${date.getFullYear()}`
}

export const formatDateTime = (value: string) => {
  const date = parseDate(value)
  if (!date) return value.trim()
  const d = String(date.getDate()).padStart(2, '0')
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const hh = String(date.getHours()).padStart(2, '0')
  const mm = String(date.getMinutes()).padStart(2, '0')
  return `${d}/${m}/${date.getFullYear()} ${hh}:${mm}`
}

export const todayInputValue = () => new Date().toISOString().slice(0, 10)
export const displayDate = (value: string) => formatDate(value) || 'Pendiente'

export const addDays = (value: string, days: number) => {
  const date = new Date(`${value}T00:00:00`)
  date.setDate(date.getDate() + days)
  return date.toISOString().slice(0, 10)
}

const daysUntilDeadline = (deadlineDate: string): number => {
  const deadline = parseDate(deadlineDate)
  if (!deadline) return Number.NaN
  deadline.setHours(0, 0, 0, 0)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return Math.ceil((deadline.getTime() - today.getTime()) / 86400000)
}
type DeadlineKind =
  | 'sin_plazo'
  | 'no_aplica'
  | 'vencido'
  | 'por_vencer'
  | 'vigente'

export interface DeadlineState {
  kind: DeadlineKind
  daysLeft: number | null
  label: string
}

export const getDeadlineState = (
  item: Pick<Expediente, 'estado' | 'plazo'>
): DeadlineState => {
  const plazo = (item.plazo || '').trim()

  if (!plazo) {
    return { kind: 'sin_plazo', daysLeft: null, label: 'Sin fecha límite' }
  }

  const days = daysUntilDeadline(plazo)

  if (!Number.isFinite(days)) {
    return { kind: 'sin_plazo', daysLeft: null, label: 'Fecha inválida' }
  }

  const aplica =
    item.estado === 'Pendiente' || item.estado === 'Sin respuesta'

  if (!aplica) {
    return { kind: 'no_aplica', daysLeft: days, label: '' }
  }

  if (days < 0) {
    const n = Math.abs(days)
    return {
      kind: 'vencido',
      daysLeft: days,
      label: `Vencido hace ${n} ${n === 1 ? 'día' : 'días'}`
    }
  }

  if (days === 0) {
    return { kind: 'por_vencer', daysLeft: 0, label: 'Vence hoy' }
  }

  if (days === 1) {
    return { kind: 'por_vencer', daysLeft: 1, label: 'Vence mañana' }
  }

  if (days <= 3) {
    return {
      kind: 'por_vencer',
      daysLeft: days,
      label: `Vence en ${days} días`
    }
  }

  return {
    kind: 'vigente',
    daysLeft: days,
    label: `Vence en ${days} días`
  }
}

export const calculateAverageResolutionTime = (expedientes: Expediente[]): number => {
  const attended = expedientes.filter(e => e.estado === 'Atendido' || e.estado === 'Archivado')
  if (attended.length === 0) return 0
  let totalDays = 0, count = 0
  attended.forEach(exp => {
    const startDate = exp.fechaIngreso
    if (!startDate) return
    const attendedEntry = exp.historial?.find(h => h.accion === 'Atendido' || h.accion === 'Archivado')
    if (!attendedEntry?.fechaHora) return
    const start = parseDate(startDate)
    const end = parseDate(attendedEntry.fechaHora)
    if (!start || !end) return
    const diffTime = Math.abs(end.getTime() - start.getTime())
    totalDays += Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    count++
  })
  return count > 0 ? Math.round(totalDays / count) : 0
}

export const exportReportToCSV = (expedientes: Expediente[]) => {
  const headers = ['Nro. Expediente', 'Fecha', 'Remitente', 'Asunto', 'Área', 'Estado', 'Prioridad', 'Plazo']
  const rows = expedientes.map(e => [
    formatNroExp(e.nroExp, false, e.fechaIngreso), e.fechaIngreso || '', getRemitenteNombre(e),
    `"${e.asunto.replace(/"/g, '""')}"`, getAreaDestino(e), e.estado, e.prioridad, e.plazo
  ])
  const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `reporte-expedientes-${new Date().toISOString().slice(0, 10)}.csv`
  link.click()
  URL.revokeObjectURL(url)
}

export const readFileAsDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (evento) => { const dato = (evento && evento.target && evento.target.result) || reader.result; if (typeof dato === 'string') resolve(dato); else reject(new Error('No se pudo leer el archivo.')) }
    reader.onerror = () => reject(reader.error || new Error('No se pudo leer el archivo.'))
    leerArchivoOptimizado(reader, file)
  })

export const MAX_ADJUNTO_BYTES = 5 * 1024 * 1024

export type AdjuntoPreparado = {
  archivo: string
  archivoData: string
  archivoTipo: string
  archivoTamano: number
}

/** Valida (PDF, JPG o PNG de hasta 5 MB) y convierte un archivo al formato que guarda la base de datos. */
export const prepararAdjunto = async (file: File): Promise<AdjuntoPreparado> => {
  const mimeType = getSupportedDocumentMimeType(file)
  if (!mimeType) throw new Error('Adjunte un archivo PDF, JPG, JPEG o PNG.')
  if (file.size > MAX_ADJUNTO_BYTES) throw new Error('El archivo no puede superar los 5 MB.')

  const dataUrl = await readFileAsDataUrl(file)
  return {
    archivo: file.name,
    // El tipo del encabezado debe coincidir con el tipo validado (algunos navegadores lo dejan vacío).
    archivoData: dataUrl.replace(/^data:[^;,]*;base64,/, `data:${mimeType};base64,`),
    archivoTipo: mimeType,
    archivoTamano: file.size
  }
}

/** Reconstruye un archivo a partir de un adjunto ya guardado (data URL en base64). */
export const dataUrlToFile = (dataUrl: string, name: string, type?: string): File => {
  const match = /^data:([^;,]*)(;base64)?,([\s\S]*)$/.exec(dataUrl)
  if (!match) throw new Error('El adjunto original no se puede leer.')

  const binary = match[2] ? atob(match[3]) : decodeURIComponent(match[3])
  const bytes = new Uint8Array(binary.length)
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index)
  }

  return new File([bytes], name, { type: type || match[1] || 'application/octet-stream' })
}
