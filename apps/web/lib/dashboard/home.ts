import 'server-only'

import { getRoleLabel } from '@/lib/auth/role-labels'
import { buildHomeView, type HomeApproval, type HomeMember, type HomeView } from '@/lib/evaluation-status/home'
import { loadSystemStages } from '@/lib/evaluation-status/load'
import { createNoCacheAdminClient } from '@/lib/supabase/ingest'
import { loadIsoJourney } from '@/lib/iso/journey-server'
import { fetchTasks } from '@/lib/tasks/data'
import { isTaskOpen } from '@/lib/tasks/origin'
import { withOrigins } from '@/lib/tasks/origin-server'
import { buildDeadlines, deadlineLimit, type Deadline, type DeadlineInput } from './deadlines'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type FluxionClient = any

export type HomeData = {
  view: HomeView
  deadlines: Deadline[]
  /** Alguna consulta de vencimientos ha fallado: la lista puede estar incompleta. */
  deadlinesIncomplete: boolean
  /** Tareas abiertas asignadas a quien mira. */
  tasks: { open: number; overdue: number }
}

type Fila = Record<string, unknown>
const uno = (v: unknown) => (Array.isArray(v) ? v[0] : v) as Fila | null | undefined

/**
 * Aprobaciones abiertas de la organización y quién decide su paso actual. Las
 * propias las dice `approval_can_decide`, igual que en Aprobaciones.
 */
async function loadApprovals(organizationId: string, members: readonly HomeMember[], mineIds: readonly string[]): Promise<HomeApproval[]> {
  const admin = createNoCacheAdminClient()
  const [{ data, error }, { data: comites }] = await Promise.all([
    admin.from('v_approval_requests').select('id, object_href, current_step')
      .eq('organization_id', organizationId).eq('status', 'pending'),
    admin.from('committees').select('id, name').eq('organization_id', organizationId),
  ])
  if (error) console.error('[inicio] no se pudieron cargar las aprobaciones:', error)

  const propias = new Set(mineIds)
  const quien = (paso: Fila | null) => {
    const ref = String(paso?.approver_ref ?? '')
    if (paso?.approver_type === 'role') return getRoleLabel(ref)
    if (paso?.approver_type === 'profile') return members.find((m) => m.id === ref)?.name ?? 'Persona designada'
    if (paso?.approver_type === 'committee') return ((comites ?? []) as Fila[]).find((c) => c.id === ref)?.name as string | undefined ?? 'Comité'
    return 'Quien aprueba'
  }
  return ((data ?? []) as Fila[]).map((r) => {
    const paso = (r.current_step ?? null) as Fila | null
    return {
      id: String(r.id),
      href: (r.object_href as string | null) ?? null,
      approver: quien(paso),
      consultation: paso?.kind === 'consultation',
      mine: propias.has(String(r.id)),
    }
  })
}

/** Todo lo que tiene fecha: vencido o dentro de la ventana de aviso. */
async function loadDeadlines(
  fluxion: FluxionClient,
  organizationId: string,
  systems: ReadonlyMap<string, string>,
  now: Date,
): Promise<{ deadlines: Deadline[]; incomplete: boolean }> {
  const limite = deadlineLimit(now)
  const finDelLimite = `${limite}T23:59:59Z`
  const [evidencias, evaluaciones, planes, acciones, incidentes, requerimientos] = await Promise.all([
    fluxion.from('system_evidences').select('id, title, ai_system_id, expires_at')
      .eq('organization_id', organizationId).in('status', ['valid', 'expired']).not('expires_at', 'is', null).lte('expires_at', limite),
    fluxion.from('fmea_evaluations').select('system_id, next_review_at')
      .eq('organization_id', organizationId).eq('state', 'approved').not('next_review_at', 'is', null).lte('next_review_at', finDelLimite),
    fluxion.from('treatment_plans').select('system_id, evaluation_id, code, deadline')
      .eq('organization_id', organizationId).not('status', 'in', '(closed,superseded)').lte('deadline', limite),
    fluxion.from('treatment_actions')
      .select('option, status, due_date, review_due_date, treatment_plans!inner(system_id, evaluation_id, status)')
      .eq('organization_id', organizationId).not('status', 'in', '(completed,cancelled)')
      .or(`due_date.lte.${limite},review_due_date.lte.${limite}`),
    fluxion.from('ai_incidents').select('id, reference, notification_deadline')
      .eq('organization_id', organizationId).eq('is_serious', true).in('notification_status', ['pending', 'initial_sent'])
      .not('notification_deadline', 'is', null).lte('notification_deadline', finDelLimite),
    fluxion.from('authority_requests').select('id, reference, authority, due_at')
      .eq('organization_id', organizationId).in('status', ['received', 'in_progress']).not('due_at', 'is', null).lte('due_at', limite),
  ])

  const resultados = { evidencias, evaluaciones, planes, acciones, incidentes, requerimientos }
  let incomplete = false
  for (const [nombre, r] of Object.entries(resultados)) {
    if (r.error) { incomplete = true; console.error(`[inicio] vencimientos, ${nombre}:`, r.error) }
  }

  const entradas: DeadlineInput[] = []
  // `systems` no lleva los retirados: lo suyo ya no vence.
  const deSistema = (id: unknown, fn: (sistema: string, base: string) => DeadlineInput) => {
    const nombre = systems.get(String(id))
    if (nombre) entradas.push(fn(nombre, `/inventario/${id}`))
  }
  for (const e of (evidencias.data ?? []) as Fila[]) {
    const comun = { kind: 'evidencia' as const, date: String(e.expires_at), title: String(e.title) }
    if (e.ai_system_id) deSistema(e.ai_system_id, (subject, base) => ({ ...comun, subject, href: `${base}?tab=evidencias` }))
    else entradas.push({ ...comun, subject: 'Organización', href: `/evidencias/${e.id}` })
  }
  for (const e of (evaluaciones.data ?? []) as Fila[]) {
    deSistema(e.system_id, (subject, base) => ({ kind: 'reevaluacion', date: String(e.next_review_at).slice(0, 10), subject, href: `${base}/fmea` }))
  }
  for (const p of (planes.data ?? []) as Fila[]) {
    deSistema(p.system_id, (subject, base) => ({ kind: 'plan', date: String(p.deadline), subject, title: String(p.code), href: `${base}/fmea/${p.evaluation_id}/plan` }))
  }
  for (const a of (acciones.data ?? []) as Fila[]) {
    const plan = uno(a.treatment_plans)
    if (!plan || plan.status === 'superseded' || plan.status === 'closed') continue
    const revision = a.option === 'aceptar' || a.option === 'diferir'
    const fecha = revision ? a.review_due_date : a.option === 'mitigar' ? a.due_date : null
    if (!fecha) continue
    deSistema(plan.system_id, (subject, base) => ({
      kind: revision ? 'revision_riesgo' : 'mitigacion', date: String(fecha), subject, href: `${base}/fmea/${plan.evaluation_id}/plan`,
    }))
  }
  for (const i of (incidentes.data ?? []) as Fila[]) {
    entradas.push({ kind: 'incidente', date: String(i.notification_deadline), subject: 'AI Act, Art. 73', title: String(i.reference), href: `/incidentes/${i.id}` })
  }
  for (const r of (requerimientos.data ?? []) as Fila[]) {
    entradas.push({ kind: 'requerimiento', date: String(r.due_at), subject: String(r.authority), title: String(r.reference), href: `/incidentes/requerimientos/${r.id}` })
  }
  return { deadlines: buildDeadlines(entradas, now), incomplete }
}

/**
 * El recorrido de cada sistema y a quién le toca. Lo usan Inicio y Mi trabajo:
 * así dicen lo mismo.
 */
export async function loadWorkView(
  fluxion: FluxionClient,
  organizationId: string,
  viewerProfileId: string,
  myApprovalIds: readonly string[],
) {
  const [stages, miembrosR, iso] = await Promise.all([
    loadSystemStages(fluxion, organizationId),
    fluxion.from('profiles').select('id, user_id, full_name, role, roles, is_active').eq('organization_id', organizationId),
    loadIsoJourney(fluxion, organizationId),
  ])
  if (miembrosR.error) console.error('[inicio] no se pudo cargar el equipo:', miembrosR.error)

  const members: HomeMember[] = ((miembrosR.data ?? []) as Fila[])
    .filter((m) => m.is_active !== false)
    .map((m) => ({
      id: String(m.id),
      userId: (m.user_id as string | null) ?? null,
      name: (m.full_name as string | null)?.trim() || 'Miembro sin nombre',
      role: m.role as string | null,
      roles: m.roles as string[] | null,
    }))
  const approvals = await loadApprovals(organizationId, members, myApprovalIds)
  const view = buildHomeView({
    systems: stages.map((s) => ({ id: s.id, name: s.name, status: s.status, level: s.level, stage: s.stage, ...s.assignees })),
    members, viewerId: viewerProfileId, approvals, iso: iso?.active ? iso.journey : null,
  })
  return { view, stages }
}

/**
 * Datos de Inicio: lo siguiente para quien mira, dónde está cada sistema y qué
 * vence. `myApprovalIds` son las que quien mira puede decidir (`getMyPendingApprovals`).
 */
export async function loadHome(
  fluxion: FluxionClient,
  organizationId: string,
  viewerProfileId: string,
  myApprovalIds: readonly string[],
): Promise<HomeData> {
  const now = new Date()
  const [{ view, stages }, asignadas] = await Promise.all([
    loadWorkView(fluxion, organizationId, viewerProfileId, myApprovalIds),
    // Se completan o reabren aquí según su origen: la cuenta coincide con Mi trabajo.
    fetchTasks(fluxion, organizationId, { assigneeId: viewerProfileId }).then((t) => withOrigins(organizationId, t)),
  ])
  const activos = new Map(stages.filter((s) => s.status !== 'retirado').map((s) => [s.id, s.name]))
  const vencimientos = await loadDeadlines(fluxion, organizationId, activos, now)

  const hoy = now.toISOString().slice(0, 10)
  const tareas = asignadas.filter(isTaskOpen)
  return {
    view,
    deadlines: vencimientos.deadlines,
    deadlinesIncomplete: vencimientos.incomplete,
    tasks: { open: tareas.length, overdue: tareas.filter((t) => t.due_date !== null && t.due_date < hoy).length },
  }
}
