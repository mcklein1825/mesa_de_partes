import { describe, it, expect, beforeEach, vi } from 'vitest'
import type { SupabaseClient } from '@supabase/supabase-js'
import { SupabaseExpedienteRepository } from '../../../src/infrastructure/supabase/repositories/SupabaseExpedienteRepository'
import { mockExpedienteRow, mockExpediente } from '../../fixtures/expedienteFixtures'

function createMockClient() {
  const client: any = {
    from: vi.fn(),
    select: vi.fn(),
    order: vi.fn(),
    limit: vi.fn(),
    eq: vi.fn(),
    single: vi.fn()
  }
  client.from.mockReturnValue(client)
  client.select.mockReturnValue(client)
  client.order.mockReturnValue(client)
  client.eq.mockReturnValue(client)
  return client
}

describe('SupabaseExpedienteRepository', () => {
  let client: any
  let repo: SupabaseExpedienteRepository

  beforeEach(() => {
    client = createMockClient()
    repo = new SupabaseExpedienteRepository(client as unknown as SupabaseClient)
  })

  it('findAll mapea las filas al dominio', async () => {
    client.limit.mockResolvedValue({ data: [mockExpedienteRow], error: null })
    const r = await repo.findAll()
    expect(r).toEqual([mockExpediente])
    expect(client.from).toHaveBeenCalledWith('mesa_partes_2026')
  })

  it('findAll usa limite default 2000', async () => {
    client.limit.mockResolvedValue({ data: [], error: null })
    await repo.findAll()
    expect(client.limit).toHaveBeenCalledWith(2000)
  })

  it('findAll respeta limite personalizado', async () => {
    client.limit.mockResolvedValue({ data: [], error: null })
    await repo.findAll(100)
    expect(client.limit).toHaveBeenCalledWith(100)
  })

  it('findAll ordena por nro_exp descendente', async () => {
    client.limit.mockResolvedValue({ data: [], error: null })
    await repo.findAll()
    expect(client.order).toHaveBeenCalledWith('nro_exp', { ascending: false })
  })

  it('findAll lanza error con mensaje cuando Supabase falla', async () => {
    client.limit.mockResolvedValue({ data: null, error: { message: 'timeout' } })
    await expect(repo.findAll()).rejects.toThrow('Error al listar expedientes: timeout')
  })

  it('findAll devuelve array vacio si data es null', async () => {
    client.limit.mockResolvedValue({ data: null, error: null })
    expect(await repo.findAll()).toEqual([])
  })

  it('findHistorial devuelve el historial del expediente', async () => {
    const h = [{ fecha: '2026-01-15', accion: 'Registro' }]
    client.single.mockResolvedValue({ data: { historial: h }, error: null })
    const r = await repo.findHistorialByExpedienteId('1')
    expect(r).toEqual(h)
    expect(client.eq).toHaveBeenCalledWith('id', 1)
  })

  it('findHistorial devuelve array vacio si historial es null', async () => {
    client.single.mockResolvedValue({ data: { historial: null }, error: null })
    expect(await repo.findHistorialByExpedienteId('1')).toEqual([])
  })

  it('findHistorial lanza error cuando el expediente no existe', async () => {
    client.single.mockResolvedValue({ data: null, error: { message: 'No rows found' } })
    await expect(repo.findHistorialByExpedienteId('999')).rejects.toThrow(
      'Error al obtener historial del expediente 999: No rows found'
    )
  })
})
