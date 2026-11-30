import type { SupabaseClient } from '@supabase/supabase-js'
import type { ExpedienteRepository } from '../../../core/domain/repositories/ExpedienteRepository'
import type { Expediente, HistoryEntry } from '../../../core/domain/entities/Expediente'
import type { ExpedienteRow } from '../types/expedienteRow'
import { mapRowToExpediente } from '../mappers/expedienteMapper'

const TABLE = 'mesa_partes_2026'
const DEFAULT_LIMIT = 2000
const COLUMNS = `
  id, nro_exp, fecha_ingreso, remitente_nombre, asunto, contenido,
  area, area_destino, estado, plazo, prioridad, archivo, archivo_tipo,
  archivo_tamano, documentos, modalidad_recepcion, entregado_a,
  canal_recepcion, folios, anexos, direccion, correo, celular,
  representante, cargo_representante, usuario_registro,
  fecha_hora_recepcion, constancia_recepcion, es_duplicado,
  fecha_sin_respuesta, duplicado_de_id, historial, requiere_gestion
`

export class SupabaseExpedienteRepository implements ExpedienteRepository {
  constructor(private readonly client: SupabaseClient) {}

  async findAll(limit: number = DEFAULT_LIMIT): Promise<Expediente[]> {
    const { data, error } = await this.client
      .from(TABLE)
      .select(COLUMNS)
      .order('nro_exp', { ascending: false })
      .limit(limit)

    if (error) throw new Error(`Error al listar expedientes: ${error.message}`)
    if (!data) return []
    return (data as unknown as ExpedienteRow[]).map(mapRowToExpediente)
  }

  async findHistorialByExpedienteId(expedienteId: string): Promise<HistoryEntry[]> {
    const { data, error } = await this.client
      .from(TABLE)
      .select('historial')
      .eq('id', Number(expedienteId))
      .single()

    if (error) {
      throw new Error(`Error al obtener historial del expediente ${expedienteId}: ${error.message}`)
    }
    return (Array.isArray(data?.historial) ? data.historial : []) as HistoryEntry[]
  }
}
