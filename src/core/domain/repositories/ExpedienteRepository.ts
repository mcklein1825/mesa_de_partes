import type { Expediente, HistoryEntry } from '../entities/Expediente'

export interface ExpedienteRepository {
  findAll(limit?: number): Promise<Expediente[]>
  findHistorialByExpedienteId(expedienteId: string): Promise<HistoryEntry[]>
}
