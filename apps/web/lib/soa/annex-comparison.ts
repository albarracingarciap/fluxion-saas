import { ISO_42001_CONTROLS } from '@/lib/templates/iso42001-catalog'

/**
 * Comparación del plan de tratamiento con el anexo A (C-16, ISO/IEC 42001, §6.1.3).
 *
 * Contrasta los controles del plan con los del anexo A que la Declaración de
 * Aplicabilidad marca como aplicables, para no omitir ninguno necesario. Un
 * control sin cubrir no impide enviar el plan: muchos son de la organización y
 * no de un sistema.
 *
 * Módulo puro.
 */

export type AnnexSituation = 'uncovered' | 'planned' | 'implemented' | 'declaration'

export const ANNEX_SITUATION_LABEL: Record<AnnexSituation, string> = {
  uncovered: 'No cubierto por el plan',
  planned: 'Previsto',
  implemented: 'Implantado',
  declaration: 'Se gestiona en la Declaración',
}

/** Acción del plan, con los controles del anexo A a los que corresponde su control. */
export type AnnexPlanFact = {
  annexCodes: readonly string[]
  /** Código de la plantilla o título del control propio. */
  label: string
  option: string | null
  status: string
  /** Estado de la evidencia de la acción (null si no tiene). */
  evidenceStatus: string | null
}

export type AnnexContext = {
  /** Controles aplicables en la Declaración; `linked`, si están vinculados a este sistema. */
  applicable: ReadonlyArray<{ code: string; linked: boolean }>
  /** Controles del anexo A con alguna plantilla del catálogo que les corresponde. */
  catalogCodes: readonly string[]
}

export type AnnexRow = {
  code: string
  title: string
  linked: boolean
  situation: AnnexSituation
  /** Controles del plan que lo cubren. */
  controls: string[]
}

export type AnnexComparison = {
  rows: AnnexRow[]
  counts: Record<AnnexSituation, number>
  /** Los cubre el plan, pero la Declaración no los marca como aplicables. */
  notApplicable: Array<{ code: string; title: string }>
}

const ORDEN = new Map(ISO_42001_CONTROLS.map((c, i) => [c.id, i]))
const TITULO = new Map(ISO_42001_CONTROLS.map((c) => [c.id, c.title]))
const porOrden = (a: string, b: string) => (ORDEN.get(a) ?? 99) - (ORDEN.get(b) ?? 99)

/** Códigos válidos del anexo A, sin repetir y en el orden de la norma. */
export function normalizeAnnexCodes(codes: readonly string[] | null | undefined): string[] {
  return Array.from(new Set(codes ?? [])).filter((c) => ORDEN.has(c)).sort(porOrden)
}

export function annexComparison(context: AnnexContext, facts: readonly AnnexPlanFact[]): AnnexComparison {
  const vivos = facts.filter((f) => f.option === 'mitigar' && f.status !== 'cancelled')
  const catalogo = new Set(context.catalogCodes)

  const rows = [...context.applicable]
    .sort((a, b) => porOrden(a.code, b.code))
    .map(({ code, linked }): AnnexRow => {
      const propios = vivos.filter((f) => f.annexCodes.includes(code))
      const situation: AnnexSituation =
        propios.some((f) => f.status === 'completed' && f.evidenceStatus === 'valid') ? 'implemented'
          : propios.length > 0 ? 'planned'
            : catalogo.has(code) ? 'uncovered' : 'declaration'
      return { code, title: TITULO.get(code) ?? code, linked, situation, controls: Array.from(new Set(propios.map((f) => f.label))).sort() }
    })

  const counts: Record<AnnexSituation, number> = { uncovered: 0, planned: 0, implemented: 0, declaration: 0 }
  for (const r of rows) counts[r.situation]++

  const aplicables = new Set(context.applicable.map((c) => c.code))
  const notApplicable = normalizeAnnexCodes(vivos.flatMap((f) => [...f.annexCodes]))
    .filter((code) => !aplicables.has(code))
    .map((code) => ({ code, title: TITULO.get(code) ?? code }))

  return { rows, counts, notApplicable }
}

/** Lo que se guarda en el historial del plan al enviarlo a aprobación. */
export type AnnexSnapshot = {
  rows: Array<Pick<AnnexRow, 'code' | 'situation' | 'controls'>>
  not_applicable: string[]
}

export function annexSnapshot(c: AnnexComparison): AnnexSnapshot {
  return {
    rows: c.rows.map(({ code, situation, controls }) => ({ code, situation, controls })),
    not_applicable: c.notApplicable.map((n) => n.code),
  }
}

export const annexTitle = (code: string): string => TITULO.get(code) ?? code
