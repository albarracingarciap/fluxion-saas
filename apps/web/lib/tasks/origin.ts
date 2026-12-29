/**
 * Origen de una tarea (rediseño, fase 5): a qué paso lleva y si ese paso ya
 * está hecho.
 *
 * Una tarea se completa sola solo cuando consta que su paso se ha hecho: si no
 * se encuentra el origen, se queda como está. Las manuales, los acuerdos de
 * comité, las acciones correctivas y el informe anual no tienen otro sitio
 * donde darse por hechos: las completa la persona.
 *
 * Módulo puro. Los datos los lee `origin-server.ts`.
 */
import type { TaskOrigin, TaskRow, TaskStatus } from './types'

/** Lo que consta del objeto que originó la tarea. */
export type OriginFact =
  | { kind: 'obligacion'; status: string; archived?: boolean }
  | { kind: 'modo'; evaluationId: string; status: string; updatedAt: string | null; action: { option: string | null; status: string } | null }
  | { kind: 'accion'; evaluationId: string | null; status: string }
  | { kind: 'control_soa'; code: string; status: string; applicable: boolean }
  | { kind: 'evidencia'; status: string; expiresAt: string | null }
  | { kind: 'evaluacion'; state: string }
  | { kind: 'requerimiento'; status: string }

export type OriginTask = Pick<TaskRow, 'id' | 'source_type' | 'source_id' | 'system_id' | 'title' | 'status' | 'created_at'>

const CERRADAS: ReadonlySet<TaskStatus> = new Set<TaskStatus>(['done', 'cancelled'])
export const isTaskOpen = (t: { status: TaskStatus }) => !CERRADAS.has(t.status)

/** Prefijo de la tarea que se crea con cada requerimiento; las demás se añaden a mano. */
export const REQUEST_ANSWER_PREFIX = 'Responder al requerimiento '
/** Una evidencia es un gap desde 30 días antes de caducar. */
const DIAS_CADUCIDAD = 30

const ACCION_CERRADA = new Set(['completed', 'accepted'])
const ACCION_ABIERTA = new Set(['pending', 'in_progress', 'evidence_pending'])

function caduca(expiresAt: string | null, today: string): boolean {
  if (!expiresAt) return false
  const limite = new Date(`${today}T00:00:00Z`)
  limite.setUTCDate(limite.getUTCDate() + DIAS_CADUCIDAD)
  return expiresAt.slice(0, 10) <= limite.toISOString().slice(0, 10)
}

/** El gap está resuelto. Mismo criterio que el análisis de gaps (`lib/gaps/data.ts`). */
export function gapResolved(f: OriginFact | undefined, today: string): boolean {
  switch (f?.kind) {
    case 'obligacion': return f.status === 'resolved' || f.status === 'excluded'
    case 'modo':
      return f.action !== null && (ACCION_CERRADA.has(f.action.status) || (f.action.option === 'mitigar' && ACCION_ABIERTA.has(f.action.status)))
    case 'accion': return ACCION_CERRADA.has(f.status)
    case 'control_soa': return !f.applicable || f.status === 'implemented' || f.status === 'externalized'
    case 'evidencia': return f.status === 'valid' && !caduca(f.expiresAt, today)
    default: return false
  }
}

/**
 * El gap vuelve a estar abierto. No es lo contrario de `gapResolved`: lo que ya
 * no se exige (obligación archivada, acción cancelada) o no consta no reabre.
 */
export function gapReopened(f: OriginFact | undefined, today: string, excluded = false): boolean {
  if (excluded) return false
  switch (f?.kind) {
    case 'obligacion': return !f.archived && !gapResolved(f, today)
    case 'modo': return f.action !== null && f.action.option !== null && f.action.option !== 'mitigar' && ACCION_ABIERTA.has(f.action.status)
    case 'accion': return ACCION_ABIERTA.has(f.status)
    case 'control_soa': return !gapResolved(f, today)
    case 'evidencia': return caduca(f.expiresAt, today)
    default: return false
  }
}

/**
 * Su último cierre fue automático. No todos los cambios de estado a mano quedan
 * en la actividad (tablero, cambio en bloque): se compara con la fecha de cierre.
 */
export function closedByOrigin(completedAt: string | null, closures: readonly string[]): boolean {
  if (!completedAt) return false
  const cierre = Date.parse(completedAt)
  return closures.some((c) => Math.abs(Date.parse(c) - cierre) < 60_000)
}

const base = (t: OriginTask) => (t.system_id ? `/inventario/${t.system_id}` : null)
const fmea = (t: OriginTask, evaluationId: string | null, resto: string) =>
  base(t) && evaluationId ? `${base(t)}/fmea/${evaluationId}/${resto}` : base(t) && `${base(t)}/fmea`

function gapOrigin(t: OriginTask, f: OriginFact | undefined): { href: string | null; step: string } {
  switch (f?.kind) {
    case 'obligacion': return { href: base(t) && `${base(t)}?tab=obligaciones`, step: 'Obligaciones' }
    case 'modo': return { href: fmea(t, f.evaluationId, 'plan'), step: 'Tratar' }
    case 'accion': return { href: fmea(t, f.evaluationId, `plan?action=${t.source_id}`), step: 'Tratar' }
    case 'control_soa': return { href: `/plantillas/soa-iso42001?control=${encodeURIComponent(f.code)}`, step: 'Declaración de Aplicabilidad' }
    case 'evidencia': return { href: base(t) && `${base(t)}?tab=evidencias`, step: 'Evidencias' }
    default: return { href: t.source_id ? `/gaps?focus=${t.source_id}` : '/gaps', step: 'Gaps' }
  }
}

/** Paso, enlace y cuándo se completa sola. Null: tarea sin origen (manual). */
export function taskOrigin(t: OriginTask, fact?: OriginFact): TaskOrigin | null {
  const id = t.source_id
  switch (t.source_type) {
    case 'treatment_action':
      return {
        step: 'Tratar', href: fmea(t, fact?.kind === 'accion' ? fact.evaluationId : null, `plan?action=${id}`),
        autoClose: 'Se completa sola al cerrar la acción en el plan de tratamiento.',
      }
    case 'fmea_item':
      return {
        step: 'Evaluar riesgos', href: fmea(t, fact?.kind === 'modo' ? fact.evaluationId : null, `evaluar?item=${id}`),
        autoClose: 'Se completa sola al evaluar el modo de fallo.',
      }
    case 'evaluation':
      return { step: 'Evaluar riesgos', href: fmea(t, id, 'evaluar'), autoClose: 'Se completa sola al aprobarse la evaluación.' }
    case 'gap':
      return { ...gapOrigin(t, fact), autoClose: 'Se completa sola al resolver el gap o excluirlo, y se reabre si el gap vuelve.' }
    case 'gap_group':
      return { step: 'Gaps', href: '/gaps', autoClose: 'Se completa sola al resolver o excluir todos los gaps que cubre, y se reabre si alguno vuelve.' }
    case 'reevaluation':
      return { step: 'Reevaluación', href: id && `/inventario/${id}#reevaluacion`, autoClose: 'Se completa sola al aprobarse lo que hay que reevaluar.' }
    case 'cease_use':
      return { step: 'Retirar o rediseñar', href: id && `/inventario/${id}`, autoClose: 'Se completa sola al retirar el sistema o si deja de ser una práctica prohibida.' }
    case 'operation_check':
      return { step: 'Datos de entrada y vigilancia', href: id && `/inventario/${id}/operacion`, autoClose: 'Se completa sola al registrar la verificación.' }
    case 'annual_report':
      return { step: 'Informe anual', href: id && `/inventario/${id}`, autoClose: null }
    case 'authority_request':
      return {
        step: 'Requerimientos', href: id && `/incidentes/requerimientos/${id}`,
        autoClose: t.title.startsWith(REQUEST_ANSWER_PREFIX) ? 'Se completa sola al marcar el requerimiento como respondido o cerrado.' : null,
      }
    case 'incident':
      return { step: 'Incidentes', href: id && `/incidentes/${id}`, autoClose: null }
    case 'committee_session':
      return { step: 'Comités', href: id && `/organizacion/sesiones/${id}`, autoClose: null }
    case 'management_review':
      return { step: 'Comités', href: '/organizacion?tab=comites', autoClose: 'Se completa sola al cerrar la sesión de revisión por la dirección.' }
    case 'signal':
      return { step: 'Supervisión', href: base(t), autoClose: null }
    default:
      return null
  }
}

/**
 * El paso de la tarea ya está hecho. `excluded`: su gap tiene una exclusión
 * activa. Los orígenes que cierran sus propias tareas (reevaluación, cese,
 * verificaciones, revisión por la dirección) no se miran aquí.
 */
export function originDone(t: OriginTask, fact: OriginFact | undefined, today: string, excluded = false): boolean {
  switch (t.source_type) {
    case 'treatment_action': return fact?.kind === 'accion' && ACCION_CERRADA.has(fact.status)
    // Si ya estaba evaluado al delegarlo, lo que se pide es volver a mirarlo.
    case 'fmea_item':
      return fact?.kind === 'modo' && fact.status === 'evaluated' && fact.updatedAt !== null && Date.parse(fact.updatedAt) > Date.parse(t.created_at)
    case 'evaluation': return fact?.kind === 'evaluacion' && (fact.state === 'approved' || fact.state === 'superseded')
    case 'gap': return excluded || gapResolved(fact, today)
    case 'authority_request':
      return fact?.kind === 'requerimiento' && t.title.startsWith(REQUEST_ANSWER_PREFIX) && (fact.status === 'answered' || fact.status === 'closed')
    default: return false
  }
}
