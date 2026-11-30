import { describe, it, expect } from 'vitest'
import { parseRemitenteNombre } from '../../../src/core/domain/valueObjects/RemitenteNombre'

describe('parseRemitenteNombre', () => {
  it('separa nombre y representante con guion', () => {
    const r = parseRemitenteNombre('Juan Pérez - Director General')
    expect(r.nombre).toBe('Juan Pérez')
    expect(r.representante).toBe('Director General')
  })

  it('tolera espacios alrededor del guion', () => {
    const r = parseRemitenteNombre('María García   -   Subdirectora')
    expect(r.nombre).toBe('María García')
    expect(r.representante).toBe('Subdirectora')
  })

  it('nombre sin representante devuelve representante vacio', () => {
    const r = parseRemitenteNombre('Juan Pérez')
    expect(r.nombre).toBe('Juan Pérez')
    expect(r.representante).toBe('')
  })

  it('string vacio devuelve ambos vacios', () => {
    const r = parseRemitenteNombre('')
    expect(r.nombre).toBe('')
    expect(r.representante).toBe('')
  })

  it('solo divide en la primera ocurrencia del guion', () => {
    const r = parseRemitenteNombre('Juan - Pérez - Director')
    expect(r.nombre).toBe('Juan')
    expect(r.representante).toBe('Pérez - Director')
  })

  it('hace trim de ambos resultados', () => {
    const r = parseRemitenteNombre('  Juan Pérez  -  Director  ')
    expect(r.nombre).toBe('Juan Pérez')
    expect(r.representante).toBe('Director')
  })
})
