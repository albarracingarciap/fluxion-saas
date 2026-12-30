/**
 * Mi trabajo (rediseño, fase 5): qué va en cada grupo de la vista Lista.
 *
 * Los pasos pendientes salen del recorrido de cada sistema con el mismo reparto
 * que Inicio (`evaluation-status/home.ts`); no son tareas guardadas. Si un paso
 * ya tiene su tarea, solo se muestra la tarea. Módulo puro.
 */
import type { HomeIso, HomeRow, HomeTask } from '../evaluation-status/home'
import { STEPS } from '../evaluation-status/stages'
import { clauseStepHref } from '../iso/journey'
import { isTaskOpen } from './origin'
import type { TaskRow, TaskSourceType } from './types'

export type WorkScope = 'mias' | 'equipo'

/** Direcciones de las tres vistas: el filtro viaja en la consulta. */
export const SCOPE_PARAM = 'ver'
export const scopeOf = (value: string | null | undefined): WorkScope => (value === 'equipo' ? 'equipo' : 'mias')
export const withScope = (href: string, scope: WorkScope) => (scope === 'equipo' ? `${href}?${SCOPE_PARAM}=equipo` : href)

export type WorkStep = {
  id: string
  systemName: string
  /** Paso del recorrido: «Evaluar riesgos». */
  step: string
  action: string
  href: string
  who: string
  unassigned: boolean
}

/** A partir de aquí, las cláusulas de un mismo paso y persona van en una sola línea. */
const MAX_CLAUSULAS = 4

export type WorkSteps = { mine: WorkStep[]; others: WorkStep[] }

/** Origen de las tareas que ya cubren un paso del recorrido. */
const TAREA_DEL_PASO: Record<string, TaskSourceType> = {
  acciones: 'treatment_action',
  reevaluacion: 'reevaluation',
  retirada: 'cease_use',
  operacion: 'operation_check',
}

/** Con alguna tarea sin asignar el paso sigue visible: nadie más la vería como suya. */
function cubierto(systemId: string, task: HomeTask, open: readonly TaskRow[], viewerId: string): boolean {
  const origen = TAREA_DEL_PASO[task.key]
  const suyas = origen ? open.filter((t) => t.source_type === origen && (t.system_id === systemId || t.source_id === systemId)) : []
  if (suyas.length === 0 || suyas.some((t) => !t.assignee_id)) return false
  return !task.mine || suyas.some((t) => t.assignee_id === viewerId)
}

const esAprobacionPropia = (t: Pick<HomeTask, 'mine' | 'href'>) => t.mine && t.href === '/aprobaciones'

export function buildWorkSteps(rows: readonly HomeRow[], tasks: readonly TaskRow[], viewerId: string, iso: HomeIso | null = null): WorkSteps {
  const open = tasks.filter(isTaskOpen)
  const out: WorkSteps = { mine: [], others: [] }
  for (const row of rows) {
    for (const t of row.tasks) {
      if (esAprobacionPropia(t) || cubierto(row.id, t, open, viewerId)) continue
      out[t.mine ? 'mine' : 'others'].push({
        id: `${row.id}:${t.key}`,
        systemName: row.name,
        step: STEPS.find((s) => s.key === t.step)?.label ?? '',
        action: t.action,
        href: t.href,
        who: t.who,
        unassigned: t.unassigned,
      })
    }
  }
  // ISO 42001 es de la organización. Su revisión por la dirección puede tener ya su tarea.
  const revision = open.filter((t) => t.source_type === 'management_review')
  const agrupadas = new Set<string>()
  const grupoDe = (t: HomeIso['tasks'][number]) => (t.key.startsWith('ISO42001-') ? `${t.step}|${t.who}` : null)
  for (const t of iso?.tasks ?? []) {
    const grupo = grupoDe(t)
    const total = grupo ? iso!.tasks.filter((x) => grupoDe(x) === grupo).length : 0
    if (grupo && total > MAX_CLAUSULAS) {
      if (agrupadas.has(grupo)) continue
      agrupadas.add(grupo)
      out[t.mine ? 'mine' : 'others'].push({
        id: `iso:${grupo}`, systemName: 'ISO 42001', step: t.step, action: `Completar ${total} cláusulas`,
        href: clauseStepHref(t.href), who: t.who, unassigned: t.unassigned,
      })
      continue
    }
    const cubierta = (t.key === 'ISO42001-9.3' || t.key === 'revision_vencida') && revision.length > 0 && revision.every((r) => r.assignee_id)
      && (!t.mine || revision.some((r) => r.assignee_id === viewerId))
    if (esAprobacionPropia(t) || cubierta) continue
    out[t.mine ? 'mine' : 'others'].push({
      id: `iso:${t.key}`, systemName: 'ISO 42001', step: t.step, action: t.action, href: t.href, who: t.who, unassigned: t.unassigned,
    })
  }
  return out
}

/** Tareas abiertas que quien mira ha creado para otra persona. */
export function requestedToOthers(tasks: readonly TaskRow[], viewerId: string | null): TaskRow[] {
  if (!viewerId) return []
  return tasks.filter((t) => isTaskOpen(t) && t.created_by === viewerId && t.assignee_id !== null && t.assignee_id !== viewerId)
}
