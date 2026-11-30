import { describe, it, expect } from 'vitest'
import { mapRowToExpediente } from '../../../src/infrastructure/supabase/mappers/expedienteMapper'
import { mockExpedienteRow, mockExpediente } from '../../fixtures/expedienteFixtures'

describe('mapRowToExpediente', () => {
  it('mapea una fila completa al dominio', () => {
    expect(mapRowToExpediente(mockExpedienteRow)).toEqual(mockExpediente)
  })

  it('aplica defaults cuando los campos vienen null', () => {
    const row = { ...mockExpedienteRow, asunto: null, contenido: null, plazo: null, archivo: null, archivo_tipo: null, archivo_tamano: null, estado: null, prioridad: null }
    const r = mapRowToExpediente(row)
    expect(r.asunto).toBe('')
    expect(r.contenido).toBe('')
    expect(r.plazo).toBe('')
    expect(r.archivo).toBe('Sin adjunto')
    expect(r.archivoTipo).toBe('')
    expect(r.archivoTamano).toBe(0)
    expect(r.estado).toBe('Pendiente')
    expect(r.prioridad).toBe('Normal')
  })

  it('remitente null produce Sin nombre', () => {
    const r = mapRowToExpediente({ ...mockExpedienteRow, remitente_nombre: null })
    expect(r.remitente).toBe('Sin nombre')
    expect(r.remitenteNombre).toBe('Sin nombre')
  })

  it('convierte id numerico a string', () => {
    const r = mapRowToExpediente({ ...mockExpedienteRow, id: 123 })
    expect(r.id).toBe('123')
  })

  it('historial null se vuelve array vacio', () => {
    const r = mapRowToExpediente({ ...mockExpedienteRow, historial: null })
    expect(r.historial).toEqual([])
  })

  it('preserva historial cuando es array valido', () => {
    const h = [{ fecha: '2026-01-15', accion: 'Registro' }]
    const r = mapRowToExpediente({ ...mockExpedienteRow, historial: h })
    expect(r.historial).toEqual(h)
  })

  it('requiere_gestion false se respeta y null vale true', () => {
    expect(mapRowToExpediente({ ...mockExpedienteRow, requiere_gestion: false }).requiereGestion).toBe(false)
    expect(mapRowToExpediente({ ...mockExpedienteRow, requiere_gestion: null }).requiereGestion).toBe(true)
  })

  it('folios y anexos null usan defaults 1 y 0', () => {
    const r = mapRowToExpediente({ ...mockExpedienteRow, folios: null, anexos: null })
    expect(r.folios).toBe(1)
    expect(r.anexos).toBe(0)
  })
})
