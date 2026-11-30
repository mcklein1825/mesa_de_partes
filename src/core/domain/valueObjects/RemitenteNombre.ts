export interface RemitenteParseado {
  nombre: string
  representante: string
}

export function parseRemitenteNombre(nombreCompleto: string): RemitenteParseado {
  const match = nombreCompleto.match(/^\s*(.*?)\s*-\s*(.*)$/s)
  if (!match) {
    return { nombre: nombreCompleto.trim(), representante: '' }
  }
  return { nombre: match[1].trim(), representante: match[2].trim() }
}
