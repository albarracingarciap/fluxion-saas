/**
 * Revisión por la dirección (B20c, DP-09; ISO/IEC 42001, §9.3).
 *
 * Es una sesión del comité Revisión por la Dirección (`session_type =
 * 'management_review'`). Al convocarla, el orden del día se rellena con las
 * entradas de §9.3.2 y los datos de la aplicación que sirven para tratarlas;
 * dos puntos más dejan constancia del compromiso de la dirección (§5.1 y §7.1,
 * C-08) y el último recoge los resultados de §9.3.3. Se celebra al menos una vez
 * cada `MANAGEMENT_REVIEW_MONTHS` meses: si no, el cron crea la tarea
 * «Celebrar la revisión por la dirección».
 *
 * Módulo puro.
 */

import type { AgendaItem, Decision } from '@/lib/governance/committee-sessions'

import { changesSummary, type ContextChanges } from './context'
import { MANAGEMENT_REVIEW_MONTHS } from './management-system'

/** Puntos del orden del día: entradas de §9.3.2 y resultados de §9.3.3. */
export const MANAGEMENT_REVIEW_INPUTS = [
  { key: 'acciones_previas', title: 'Estado de las acciones de revisiones por la dirección anteriores (§9.3.2 a)' },
  { key: 'cuestiones', title: 'Cambios en las cuestiones externas e internas pertinentes al SGAI (§9.3.2 b)' },
  { key: 'partes_interesadas', title: 'Cambios en las necesidades y expectativas de las partes interesadas (§9.3.2 c)' },
  { key: 'no_conformidades', title: 'Desempeño del SGAI: no conformidades y acciones correctivas (§9.3.2 d 1)' },
  { key: 'seguimiento', title: 'Desempeño del SGAI: resultados de seguimiento y medición (§9.3.2 d 2)' },
  { key: 'auditorias', title: 'Desempeño del SGAI: resultados de auditoría (§9.3.2 d 3)' },
  { key: 'mejora', title: 'Oportunidades de mejora continua (§9.3.2 e)' },
  { key: 'resultados', title: 'Resultados: decisiones de mejora continua y cambios necesarios en el SGAI (§9.3.3)' },
] as const

export type ManagementReviewInputKey = typeof MANAGEMENT_REVIEW_INPUTS[number]['key']

/**
 * Compromiso de la dirección (C-08). No son entradas de §9.3.2, así que se
 * rotulan con su propia cláusula. `clause`: a la que se vincula el acta si el
 * punto se trató.
 */
export const MANAGEMENT_COMMITMENT_POINTS = [
  { key: 'recursos', clause: 'ISO42001-7.1', title: 'Recursos del sistema de gestión (§7.1)' },
  { key: 'comunicacion', clause: 'ISO42001-5.1', title: 'Comunicación de la importancia del sistema de gestión (§5.1)' },
] as const

/** Datos de la aplicación desde la revisión anterior (o desde siempre, si no hubo). */
export type ManagementReviewData = {
  /** Fecha de la revisión anterior; null si es la primera. */
  previousReviewAt: string | null
  previousActions: { total: number; done: number; open: number; overdue: number }
  /** `retired`: retirados en total (la aplicación no guarda la fecha de retirada). */
  systems: { active: number; highRisk: number; newSincePrevious: number; retired: number }
  authorityRequests: number
  /** Cambios en el contexto y las partes interesadas (C-06); null si no se pudieron leer. */
  context: ContextChanges | null
  incidents: { total: number; serious: number; open: number }
  openReevaluations: number
  overdueTreatmentActions: number
  expiredEvidences: number
  sgai: { resolved: number; total: number }
  soa: { lifecycle: string | null; implemented: number; applicable: number }
  /** Estado de la cláusula §9.2 (auditoría interna) en el sistema de gestión. */
  internalAuditStatus: string | null
  /** Miembros activos con el rol de Responsable del SGAI. */
  sgaiManagers: number
  /** Estado de las cláusulas de los puntos de compromiso de la dirección (C-08). */
  commitment: { resources: string | null; policy: string | null; awareness: string | null }
  literacy: { members: number; withLiteracy: number }
}

const SOA_LIFECYCLE: Record<string, string> = { draft: 'en borrador', under_review: 'en revisión', approved: 'aprobada' }
const STATUS: Record<string, string> = { pending: 'Pendiente', in_progress: 'En curso', resolved: 'Resuelta' }

const estado = (s: string | null) => (s ? STATUS[s] ?? s : 'sin registrar')

const desde = (d: ManagementReviewData) =>
  d.previousReviewAt ? `desde la revisión del ${new Date(d.previousReviewAt).toLocaleDateString('es-ES')}` : 'sin revisión anterior'

const contexto = (que: 'issues' | 'parties', d: ManagementReviewData) =>
  d.context ? changesSummary(que, d.context, desde(d)) : ['No se pudo leer el registro de ISO 42001 › Contexto. Actualiza los datos.']

/** Resumen de datos de cada punto; null en los que no tienen datos de la aplicación. */
export function managementReviewSummary(key: string, d: ManagementReviewData): string | null {
  switch (key) {
    case 'acciones_previas':
      return d.previousReviewAt
        ? `Acuerdos con tarea de la revisión del ${new Date(d.previousReviewAt).toLocaleDateString('es-ES')}: ${d.previousActions.total}; completados ${d.previousActions.done}, abiertos ${d.previousActions.open} (${d.previousActions.overdue} vencidos).`
        : 'Primera revisión por la dirección: no hay acciones anteriores.'
    case 'cuestiones':
      return [
        ...contexto('issues', d),
        `Sistemas de IA en uso: ${d.systems.active} (${d.systems.highRisk} de alto riesgo). Altas ${desde(d)}: ${d.systems.newSincePrevious}. Retirados: ${d.systems.retired}.`,
      ].join('\n')
    case 'partes_interesadas':
      return [...contexto('parties', d), `Requerimientos de la autoridad recibidos ${desde(d)}: ${d.authorityRequests}.`].join('\n')
    case 'no_conformidades':
      return `Incidentes ${desde(d)}: ${d.incidents.total} (${d.incidents.serious} graves); abiertos ahora: ${d.incidents.open}. Acciones de tratamiento vencidas: ${d.overdueTreatmentActions}.`
    case 'seguimiento':
      return [
        `Cláusulas del sistema de gestión resueltas: ${d.sgai.resolved} de ${d.sgai.total}.`,
        `Declaración de Aplicabilidad ${d.soa.lifecycle ? SOA_LIFECYCLE[d.soa.lifecycle] ?? d.soa.lifecycle : 'sin iniciar'}: ${d.soa.implemented} de ${d.soa.applicable} controles aplicables implantados.`,
        `Reevaluaciones abiertas: ${d.openReevaluations}. Evidencias caducadas: ${d.expiredEvidences}.`,
        `Alfabetización en IA: ${d.literacy.withLiteracy} de ${d.literacy.members} miembros activos.`,
      ].join('\n')
    case 'auditorias':
      return `Auditoría interna (§9.2) en el sistema de gestión: ${estado(d.internalAuditStatus)}.`
    case 'recursos':
      return `Responsable del SGAI: ${d.sgaiManagers === 0 ? 'sin asignar' : d.sgaiManagers === 1 ? '1 persona' : `${d.sgaiManagers} personas`}. Cláusula de recursos (§7.1): ${estado(d.commitment.resources)}.`
    case 'comunicacion':
      return `Política de IA (§5.2): ${estado(d.commitment.policy)}. Toma de conciencia (§7.3): ${estado(d.commitment.awareness)}.`
    default:
      return null
  }
}

/** Orden del día de una revisión por la dirección, con los datos de la aplicación. */
export function managementReviewAgenda(d: ManagementReviewData): AgendaItem[] {
  return conCompromiso(MANAGEMENT_REVIEW_INPUTS.map((p, i) => punto(`rd${i + 1}`, p, d)), d)
}

const punto = (id: string, p: { key: string; title: string }, d: ManagementReviewData): AgendaItem => ({
  id,
  title: p.title,
  notes: '',
  approval_request_id: null,
  input_key: p.key,
  data_summary: managementReviewSummary(p.key, d),
})

/** Añade los puntos de compromiso que falten, justo antes de los resultados. */
function conCompromiso(agenda: AgendaItem[], d: ManagementReviewData): AgendaItem[] {
  const faltan = MANAGEMENT_COMMITMENT_POINTS.filter((c) => !agenda.some((p) => p.input_key === c.key))
    .map((c) => punto(`rd-${c.key}`, c, d))
  const i = agenda.findIndex((p) => p.input_key === 'resultados')
  const corte = i < 0 ? agenda.length : i
  return [...agenda.slice(0, corte), ...faltan, ...agenda.slice(corte)]
}

/**
 * Puntos de compromiso tratados y sin tratar. Un punto se trató si tiene notas
 * o un acuerdo: sin eso, el acta no acredita su cláusula.
 */
export function commitmentPoints(agenda: readonly AgendaItem[], decisions: readonly Decision[]) {
  const tratado = (key: string) => agenda.some((p) => p.input_key === key
    && (p.notes.trim() !== '' || decisions.some((a) => a.agenda_item_id === p.id && a.text.trim() !== '')))
  return {
    treated: MANAGEMENT_COMMITMENT_POINTS.filter((c) => tratado(c.key)),
    untreated: MANAGEMENT_COMMITMENT_POINTS.filter((c) => !tratado(c.key)),
  }
}

/**
 * Recalcula los datos de los puntos sin tocar lo redactado. Repone los de
 * compromiso que falten: las sesiones convocadas antes de C-08 no los tienen.
 */
export function refreshManagementReviewAgenda(agenda: readonly AgendaItem[], d: ManagementReviewData): AgendaItem[] {
  // Una sesión que se convocó con otro tipo no tiene los puntos: se añaden delante.
  if (!agenda.some((p) => p.input_key)) return [...managementReviewAgenda(d), ...agenda]
  return conCompromiso(agenda.map((p) => (p.input_key ? { ...p, data_summary: managementReviewSummary(p.input_key, d) } : p)), d)
}

function sumarMeses(iso: string, meses: number): string {
  const f = new Date(iso)
  f.setUTCMonth(f.getUTCMonth() + meses)
  return f.toISOString()
}

/** Días de antelación con que se crea la tarea (y plazo de la primera revisión). */
export const REVIEW_NOTICE_DAYS = 30

/**
 * Si toca crear la tarea y su fecha límite: 12 meses después de la última
 * revisión, avisando `REVIEW_NOTICE_DAYS` días antes. Sin revisión anterior,
 * toca ya, con ese mismo plazo.
 */
export function managementReviewDue(lastReviewAt: string | null, nowIso: string): { due: boolean; dueDate: string } {
  if (!lastReviewAt) {
    const f = new Date(nowIso)
    f.setUTCDate(f.getUTCDate() + REVIEW_NOTICE_DAYS)
    return { due: true, dueDate: f.toISOString().slice(0, 10) }
  }
  const vence = new Date(sumarMeses(lastReviewAt, MANAGEMENT_REVIEW_MONTHS))
  const aviso = new Date(vence)
  aviso.setUTCDate(aviso.getUTCDate() - REVIEW_NOTICE_DAYS)
  return { due: aviso.toISOString() <= nowIso, dueDate: vence.toISOString().slice(0, 10) }
}

/** La organización sigue ISO/IEC 42001: lo declara como marco aplicable o ha constituido el comité. */
export function followsIso42001(normativeModules: readonly string[] | null | undefined, hasDirectorReviewCommittee: boolean): boolean {
  return hasDirectorReviewCommittee || (normativeModules ?? []).some((m) => /42001/.test(m))
}

export const MANAGEMENT_REVIEW_TASK_TITLE = 'Celebrar la revisión por la dirección (ISO/IEC 42001, §9.3)'
