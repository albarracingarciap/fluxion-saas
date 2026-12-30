/**
 * Proveedor externo en la tarjeta «Dependencias externas» de la ficha (C-28).
 *
 * El origen del sistema (`provider_origin`) y el nombre del proveedor
 * (`external_provider`) se guardan por separado: que falte el nombre no
 * significa que el sistema sea interno.
 *
 * Módulo puro.
 */

const CODIGO_ABIERTO = new Set(['oss', 'open_source'])

export type ExternalDependency = {
  name: string
  label: string
  /** Falta un dato que se completa editando el sistema. */
  incomplete: boolean
}

export function externalDependency(origin: string | null | undefined, provider: string | null | undefined): ExternalDependency {
  if (provider?.trim()) return { name: provider.trim(), label: 'Activo', incomplete: false }
  if (!origin) return { name: 'Origen sin indicar', label: 'Falta', incomplete: true }
  if (origin === 'interno') return { name: 'Sin proveedor externo', label: 'Interno', incomplete: false }
  // La edición no pide proveedor en los sistemas de código abierto.
  if (CODIGO_ABIERTO.has(origin)) return { name: 'Sin proveedor externo', label: 'Open Source', incomplete: false }
  return { name: 'Proveedor sin indicar', label: 'Falta', incomplete: true }
}
