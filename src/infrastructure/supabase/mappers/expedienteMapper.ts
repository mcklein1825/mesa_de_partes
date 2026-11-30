import type { ExpedienteRow } from '../types/expedienteRow'
import type { Expediente, HistoryEntry, Status } from '../../../core/domain/entities/Expediente'

export function mapRowToExpediente(row: ExpedienteRow): Expediente {
  const nombreCompleto = row.remitente_nombre || 'Sin nombre'
  return {
    id: String(row.id ?? ''),
    nroExp: String(row.nro_exp ?? ''),
    esDuplicado: Boolean(row.es_duplicado),
    requiereGestion: row.requiere_gestion !== false,
    fechaIngreso: row.fecha_ingreso || '',
    remitente: nombreCompleto,
    remitenteNombre: nombreCompleto,
    asunto: row.asunto || '',
    contenido: row.contenido || '',
    area: row.area || '',
    areaDestino: row.area_destino || '',
    estado: (row.estado || 'Pendiente') as Status,
    plazo: row.plazo || '',
    fechaSinRespuesta: row.fecha_sin_respuesta || '',
    prioridad: (row.prioridad || 'Normal') as 'Normal' | 'Alta',
    archivo: row.archivo || 'Sin adjunto',
    archivoData: '',
    archivoTipo: row.archivo_tipo || '',
    archivoTamano: row.archivo_tamano || 0,
    modalidadRecepcion: row.modalidad_recepcion || undefined,
    entregadoA: row.entregado_a || '',
    canalRecepcion: row.canal_recepcion || '',
    folios: row.folios ?? 1,
    anexos: row.anexos ?? 0,
    direccion: row.direccion || '',
    correo: row.correo || '',
    celular: row.celular || '',
    representante: row.representante || '',
    cargoRepresentante: row.cargo_representante || '',
    usuarioRegistro: row.usuario_registro || '',
    fechaHoraRecepcion: row.fecha_hora_recepcion || '',
    constanciaRecepcion: row.constancia_recepcion || '',
    historial: (Array.isArray(row.historial) ? row.historial : []) as HistoryEntry[]
  }
}
