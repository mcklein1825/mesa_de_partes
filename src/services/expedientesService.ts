import { supabase } from '../lib/supabaseClient'
import type { Expediente, HistoryEntry } from '../types'
import { normalizeExpediente } from '../utils/expedienteHelpers'
import { SupabaseExpedienteRepository } from '../infrastructure/supabase/repositories/SupabaseExpedienteRepository'

const repository = new SupabaseExpedienteRepository(supabase)

export const fetchExpedientes = async (): Promise<Expediente[]> => {
  const rows = await repository.findAll()
  return rows.map(item => normalizeExpediente(item))
}

export const fetchHistorialExpediente = async (expedienteId: string): Promise<HistoryEntry[]> => {
  return repository.findHistorialByExpedienteId(expedienteId)
}
