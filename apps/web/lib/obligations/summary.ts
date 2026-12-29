/**
 * Recuento y cumplimiento de las obligaciones de un sistema.
 *
 * Única fuente de la ficha y del Dashboard: antes cada uno calculaba su
 * porcentaje y no coincidían. Módulo puro.
 */

/** Estado de una obligación propuesta por el motor que nadie ha aceptado ni excluido. */
export const OBLIGATION_SUGGESTED = 'suggested'

export type ObligationSummary = {
  /** Por aceptar o excluir. */
  suggested: number
  /** Aceptadas sin empezar o bloqueadas. */
  pending: number
  inProgress: number
  resolved: number
  excluded: number
  /** % de resueltas sobre las no excluidas; null si no hay ninguna exigible. */
  compliance: number | null
}

/**
 * Estados de las obligaciones de un sistema. Sin filas guardadas, las que
 * propuso el motor (`aiact_obligations`) están todas por aceptar.
 */
export function obligationStatuses(
  rows: ReadonlyArray<{ status: string }>,
  engineObligations: readonly string[] | null | undefined,
): string[] {
  if (rows.length > 0) return rows.map((r) => r.status)
  return (engineObligations ?? []).map(() => OBLIGATION_SUGGESTED)
}

export function summarizeObligations(statuses: readonly string[]): ObligationSummary {
  const contar = (...estados: string[]) => statuses.filter((s) => estados.includes(s)).length
  const resolved = contar('resolved')
  const excluded = contar('excluded')
  const exigibles = statuses.length - excluded
  return {
    suggested: contar(OBLIGATION_SUGGESTED),
    pending: contar('pending', 'blocked'),
    inProgress: contar('in_progress'),
    resolved,
    excluded,
    compliance: exigibles > 0 ? Math.round((resolved / exigibles) * 100) : null,
  }
}

/** Media de los sistemas con obligaciones exigibles; null si no hay ninguno. */
export function averageCompliance(values: ReadonlyArray<number | null>): number | null {
  const conDato = values.filter((v): v is number => v !== null)
  return conDato.length > 0 ? Math.round(conDato.reduce((a, b) => a + b, 0) / conDato.length) : null
}
