/**
 * Plazo de conservación de las evidencias (C-48; AI Act, Art. 18).
 *
 * El proveedor de un sistema de alto riesgo conserva su documentación diez
 * años. El plazo de la organización es declarativo: aquí solo se avisa, no se
 * cambia el valor guardado.
 *
 * Módulo puro.
 */

import { applicabilityFacts } from '@/lib/documents/applicability'

export const PROVIDER_DOCS_RETENTION_MONTHS = 120

/** Sistemas de alto riesgo de los que la organización es proveedora. Cuentan los retirados: el plazo sigue corriendo. */
export function highRiskProviderSystems(systems: ReadonlyArray<Record<string, unknown>>): number {
  return systems.map(applicabilityFacts).filter((f) => f.level === 'high' && f.valueChainRoles.includes('provider')).length
}

/** Aviso si el plazo elegido es menor que el del Art. 18 y la organización tiene sistemas a los que aplica. */
export function evidenceRetentionWarning(months: number, providerSystems: number): string | null {
  if (providerSystems === 0 || months >= PROVIDER_DOCS_RETENTION_MONTHS) return null
  const sistemas = providerSystems === 1 ? 'un sistema de alto riesgo' : `${providerSystems} sistemas de alto riesgo`
  return `Tu organización es proveedora de ${sistemas} y el plazo elegido es menor de 10 años.`
}
