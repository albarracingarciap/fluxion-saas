import 'server-only'

import { createNoCacheAdminClient } from '@/lib/supabase/ingest'
import { gapResolved, isTaskOpen, originDone, taskOrigin, type OriginFact, type OriginTask } from './origin'
import type { TaskRow } from './types'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type FluxionClient = any
type Fila = Record<string, unknown>

/** Los identificadores van en la dirección de la consulta: por tandas. */
const TANDA = 80
const uno = (v: unknown) => (Array.isArray(v) ? v[0] : v) as Fila | null | undefined
const texto = (v: unknown) => (v == null ? null : String(v))

/** Tablas sin `organization_id` propio: se comprueba el de la fila de la que cuelgan. */
const ORGANIZACION: Record<string, string> = {
  fmea_items: 'fmea_evaluations.organization_id',
  organization_soa_system_links: 'organization_soa_controls.organization_id',
  task_gap_links: 'tasks.organization_id',
}

async function porIds(admin: FluxionClient, organizationId: string, tabla: string, columnas: string, ids: readonly string[], campo = 'id'): Promise<Fila[]> {
  const tandas: string[][] = []
  for (let i = 0; i < ids.length; i += TANDA) tandas.push(ids.slice(i, i + TANDA))
  const filas = await Promise.all(tandas.map(async (t) => {
    const { data, error } = await admin.from(tabla).select(columnas).in(campo, t)
      .eq(ORGANIZACION[tabla] ?? 'organization_id', organizationId)
    if (error) console.error(`[tareas] origen, ${tabla}:`, error.message)
    return (data ?? []) as Fila[]
  }))
  return filas.flat()
}

/** Objetos de los que puede salir un gap, por su identificador. */
async function loadGapFacts(admin: FluxionClient, organizationId: string, ids: readonly string[]): Promise<Map<string, OriginFact>> {
  const facts = new Map<string, OriginFact>()
  if (ids.length === 0) return facts
  const leer = (tabla: string, columnas: string) => porIds(admin, organizationId, tabla, columnas, ids)
  const [obligaciones, modos, acciones, vinculos, evidencias] = await Promise.all([
    leer('system_obligations', 'id, status'),
    loadItemFacts(admin, organizationId, ids),
    leer('treatment_actions', 'id, status, treatment_plans(evaluation_id)'),
    leer('organization_soa_system_links', 'id, organization_soa_controls!inner(organization_id, control_code, status, is_applicable)'),
    leer('system_evidences', 'id, status, expires_at'),
  ])
  for (const o of obligaciones) facts.set(String(o.id), { kind: 'obligacion', status: String(o.status) })
  modos.forEach((f, id) => facts.set(id, f))
  for (const a of acciones) facts.set(String(a.id), { kind: 'accion', evaluationId: texto(uno(a.treatment_plans)?.evaluation_id), status: String(a.status) })
  for (const v of vinculos) {
    const c = uno(v.organization_soa_controls)
    if (c) facts.set(String(v.id), { kind: 'control_soa', code: String(c.control_code), status: String(c.status), applicable: c.is_applicable !== false })
  }
  for (const e of evidencias) facts.set(String(e.id), { kind: 'evidencia', status: String(e.status), expiresAt: texto(e.expires_at) })
  return facts
}

async function loadItemFacts(admin: FluxionClient, organizationId: string, ids: readonly string[]): Promise<Map<string, OriginFact>> {
  const [items, acciones] = await Promise.all([
    porIds(admin, organizationId, 'fmea_items', 'id, evaluation_id, status, updated_at, fmea_evaluations!inner(organization_id)', ids),
    porIds(admin, organizationId, 'treatment_actions', 'fmea_item_id, option, status', ids, 'fmea_item_id'),
  ])
  const accionDe = new Map(acciones.map((a) => [String(a.fmea_item_id), { option: texto(a.option), status: String(a.status) }]))
  return new Map(items.map((i) => [String(i.id), {
    kind: 'modo' as const, evaluationId: String(i.evaluation_id), status: String(i.status),
    updatedAt: texto(i.updated_at), action: accionDe.get(String(i.id)) ?? null,
  }]))
}

/** Gaps con una exclusión activa y sin caducar. */
async function loadExcludedGaps(admin: FluxionClient, organizationId: string, ids: readonly string[]): Promise<Set<string>> {
  const filas = await porIds(admin, organizationId, 'gap_dispositions', 'gap_source_id, status, expires_at', ids, 'gap_source_id')
  const ahora = Date.now()
  return new Set(filas
    .filter((d) => (d.status ?? 'active') === 'active' && (!d.expires_at || Date.parse(String(d.expires_at)) > ahora))
    .map((d) => String(d.gap_source_id)))
}

type Resultado = { facts: Map<string, OriginFact>; done: Set<string> }

async function resolve(admin: FluxionClient, organizationId: string, tasks: readonly OriginTask[]): Promise<Resultado> {
  const de = (...origenes: string[]) =>
    Array.from(new Set(tasks.filter((t) => origenes.includes(t.source_type) && t.source_id).map((t) => t.source_id as string)))
  const grupos = tasks.filter((t) => t.source_type === 'gap_group' && isTaskOpen(t)).map((t) => t.id)
  const vinculos = grupos.length ? await porIds(admin, organizationId, 'task_gap_links', 'task_id, gap_source_id, tasks!inner(organization_id)', grupos, 'task_id') : []

  const idsGap = Array.from(new Set([...de('gap'), ...vinculos.map((v) => texto(v.gap_source_id)).filter((v): v is string => v !== null)]))
  const idsAccion = de('treatment_action')
  const [gaps, excluidos, modos, acciones, evaluaciones, requerimientos] = await Promise.all([
    loadGapFacts(admin, organizationId, idsGap),
    idsGap.length ? loadExcludedGaps(admin, organizationId, idsGap) : new Set<string>(),
    loadItemFacts(admin, organizationId, de('fmea_item')),
    porIds(admin, organizationId, 'treatment_actions', 'id, status, treatment_plans(evaluation_id)', idsAccion),
    porIds(admin, organizationId, 'fmea_evaluations', 'id, state', de('evaluation')),
    porIds(admin, organizationId, 'authority_requests', 'id, status', de('authority_request')),
  ])

  const facts = new Map<string, OriginFact>(gaps)
  modos.forEach((f, id) => facts.set(id, f))
  for (const a of acciones) facts.set(String(a.id), { kind: 'accion', evaluationId: texto(uno(a.treatment_plans)?.evaluation_id), status: String(a.status) })
  for (const e of evaluaciones) facts.set(String(e.id), { kind: 'evaluacion', state: String(e.state) })
  for (const r of requerimientos) facts.set(String(r.id), { kind: 'requerimiento', status: String(r.status) })

  const hoy = new Date().toISOString().slice(0, 10)
  const done = new Set<string>()
  for (const t of tasks) {
    if (!isTaskOpen(t)) continue
    if (t.source_type === 'gap_group') {
      const suyos = vinculos.filter((v) => v.task_id === t.id).map((v) => texto(v.gap_source_id))
      if (suyos.length > 0 && suyos.every((id) => id !== null && (excluidos.has(id) || gapResolved(facts.get(id), hoy)))) done.add(t.id)
    } else if (t.source_id && originDone(t, facts.get(t.source_id), hoy, excluidos.has(t.source_id))) {
      done.add(t.id)
    }
  }
  return { facts, done }
}

/** Completa las tareas y lo deja en su actividad. Devuelve las que ha completado. */
async function complete(admin: FluxionClient, organizationId: string, ids: readonly string[]): Promise<Map<string, string>> {
  const hechas = new Map<string, string>()
  for (let i = 0; i < ids.length; i += TANDA) {
    const { data, error } = await admin.from('tasks')
      .update({ status: 'done' })
      .eq('organization_id', organizationId)
      .in('id', ids.slice(i, i + TANDA))
      .not('status', 'in', '(done,cancelled)')
      .select('id, completed_at')
    if (error) { console.error('[tareas] cierre por origen:', error.message); continue }
    const filas = (data ?? []) as Fila[]
    for (const t of filas) hechas.set(String(t.id), texto(t.completed_at) ?? new Date().toISOString())
    if (filas.length > 0) {
      const { error: logError } = await admin.from('task_activity_log')
        .insert(filas.map((t) => ({ task_id: t.id, actor_id: null, action: 'completed_by_origin', field: 'status', new_value: 'done' })))
      if (logError) console.error('[tareas] actividad del cierre:', logError.message)
    }
  }
  return hechas
}

/**
 * Añade a cada tarea el paso del que sale y completa las que ya lo tienen
 * hecho. Con el cliente de servicio: quien mira puede no tener permiso sobre la
 * tarea de otra persona, y el cierre no depende de quién abra la pantalla.
 */
export async function withOrigins(organizationId: string, tasks: readonly TaskRow[]): Promise<TaskRow[]> {
  const admin = createNoCacheAdminClient()
  const { facts, done } = await resolve(admin, organizationId, tasks)
  const hechas = done.size > 0 ? await complete(admin, organizationId, Array.from(done)) : new Map<string, string>()
  return tasks.map((t) => ({
    ...t,
    ...(hechas.has(t.id) ? { status: 'done' as const, completed_at: hechas.get(t.id)! } : {}),
    origin: taskOrigin(t, t.source_id ? facts.get(t.source_id) : undefined),
  }))
}

/** Cron diario: lo mismo para todas las organizaciones, sin que nadie abra Mi trabajo. */
export async function completeOriginTasks(): Promise<number> {
  const admin = createNoCacheAdminClient()
  const { data, error } = await admin.from('tasks')
    .select('id, organization_id, system_id, source_type, source_id, title, status, created_at')
    .in('source_type', ['treatment_action', 'fmea_item', 'evaluation', 'gap', 'gap_group', 'authority_request'])
    .not('status', 'in', '(done,cancelled)')
  if (error) { console.error('[tareas] cierre por origen:', error.message); return 0 }
  const porOrg = new Map<string, OriginTask[]>()
  for (const t of (data ?? []) as Array<OriginTask & { organization_id: string }>) {
    porOrg.set(t.organization_id, [...(porOrg.get(t.organization_id) ?? []), t])
  }
  let total = 0
  for (const [orgId, tareas] of Array.from(porOrg.entries())) {
    const { done } = await resolve(admin, orgId, tareas)
    if (done.size > 0) total += (await complete(admin, orgId, Array.from(done))).size
  }
  return total
}
