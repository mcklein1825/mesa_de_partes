import { describe, it, expect } from 'vitest'
import { normalizeExpediente } from '../../../src/utils/expedienteHelpers'
import { mockExpediente } from '../../fixtures/expedienteFixtures'

describe('normalizeExpediente', () => {
  it('sintetiza historial inicial cuando viene vacio', () => {
    const r = normalizeExpediente({ ...mockExpediente, historial: [] })
    expect(r.historial.length).toBeGreaterThanOrEqual(1)
    expect(r.historial[0].accion).toBe('Pendiente')
  })

  it('usa Solo registro cuando requiereGestion es false', () => {
    const r = normalizeExpediente({ ...mockExpediente, historial: [], requiereGestion: false })
    expect(r.historial[0].accion).toBe('Solo registro')
  })

  it('preserva historial cuando ya tiene entradas', () => {
    const h = [{ fechaHora: 'x', areaOrigen: 'a', areaDestino: 'b', accion: 'Derivado', observacion: 'o', responsable: 'r' }]
    const r = normalizeExpediente({ ...mockExpediente, historial: h })
    expect(r.historial).toEqual(h)
  })

  it('aplica fallback de areaDestino hacia entregadoA', () => {
    const r = normalizeExpediente({ ...mockExpediente, areaDestino: '', entregadoA: 'Oficina X', area: 'Y' })
    expect(r.areaDestino).toBe('Oficina X')
  })
})
