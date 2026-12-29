/**
 * Inicio (rediseño, fase 4): quién actúa en cada sistema y qué depende de la
 * persona que mira.
 *
 * El paso y lo que falta salen de `stages.ts`. Aquí se decide a quién le toca:
 *   - con una aprobación abierta, a quien puede decidirla (`approval_can_decide`);
 *   - una mitigación, a su responsable;
 *   - una evaluación empezada, a quien la empezó;
 *   - lo demás, a los roles que lo preparan según el mapa de DP-01
 *     (docs/producto/plan-resolucion-gaps.md, Parte I, §5), siempre entre los
 *     que la acción admite. «Responsable del sistema» es la persona designada
 *     en la ficha; si no hay, cualquiera con ese rol.
 * Si nadie tiene esos roles, le toca a un rol de respaldo que también pueda
 * hacerlo y, si no lo hay, se dice que está sin asignar.
 *
 * Solo orienta: no concede ni quita permisos. Módulo puro.
 */

import { PLAN_PREPARER_ROLES } from '../auth/roles-flujo'
import { getRoleLabel } from '../auth/role-labels'
import { hasAnyRole, hasRole } from '../auth/roles'
import { RECONCILE_ROLES } from '../ai-act/reconciliation'
import { isoDoable, isoProgress, SOA_HREF, type IsoItem, type IsoJourney } from '../iso/journey'
import { alertText, compareBacklog, stageProgress, type StageItem, type StageProgress, type StepKey, type SystemStage } from './stages'

export type HomeMember = {
  id: string
  userId: string | null
  name: string
  role?: string | null
  roles?: string[] | null
}

/** Aprobación abierta sobre el plan o un documento de un sistema. */
export type HomeApproval = {
  id: string
  /** Pantalla del objeto: con ella se casa con lo que falta en el recorrido. */
  href: string | null
  /** Quién decide el paso actual: «Comité de IA», «Responsable del SGAI»… */
  approver: string
  consultation: boolean
  mine: boolean
}

export type HomeSystem = {
  id: string
  name: string
  status: string
  level: string | null
  stage: SystemStage
  /** `ai_systems.owner_profile_id`. */
  ownerProfileId: string | null
  /** Usuario que empezó la evaluación en borrador. */
  evaluatorUserId: string | null
  /** Usuario responsable de cada mitigación abierta; null si no tiene. */
  actionOwnerUserIds: ReadonlyArray<string | null>
}

export type HomeTask = {
  key: string
  step: StepKey
  action: string
  href: string
  /** «Tú», un nombre, uno o varios roles, o «Sin asignar». */
  who: string
  mine: boolean
  /** Nadie puede hacerlo: falta asignar el rol. */
  unassigned: boolean
}

export type HomeRow = {
  id: string
  name: string
  status: string
  level: string | null
  progress: StageProgress
  task: HomeTask | null
  /** Todo lo que se puede hacer ya, sea de quien sea (Mi trabajo, fase 5). */
  tasks: HomeTask[]
  alert: string | null
}

/** El recorrido de ISO/IEC 42001, que es de la organización (fase 6). */
export type HomeIso = {
  progress: Pick<StageProgress, 'label' | 'segments'>
  task: IsoTask | null
  tasks: IsoTask[]
  /** Lo vencido que no es ya la tarea que se muestra. */
  alert: string | null
}
export type IsoTask = Omit<HomeTask, 'step'> & { step: string }

export type HomeView = {
  rows: HomeRow[]
  /** Null si la organización no sigue la norma o no se ha podido calcular. */
  iso: HomeIso | null
  /** Lo primero que depende de quien mira. */
  nextUp: { system: string; action: string; reason: string; href: string; cta: string } | null
  mineCount: number
  /** Sistemas con algo pendiente que no depende de quien mira. */
  othersCount: number
  vigentes: number
  /** Sistemas que tienen que llegar a Vigente: ni retirados ni fuera del ámbito. */
  exigibles: number
  /** Aprobaciones propias que no son el siguiente paso de ningún sistema. */
  otherApprovals: number
}

type Reparto = { roles: readonly string[]; respaldo: readonly string[] }

const GESTION = ['sgai_manager', 'org_admin'] as const
const SISTEMA: Reparto = { roles: ['system_owner'], respaldo: ['compliance_analyst', ...GESTION] }
const CUMPLIMIENTO: Reparto = { roles: ['system_owner', 'compliance_analyst'], respaldo: GESTION }
/** Preparar el plan no tiene respaldo: la acción solo admite a estos roles. */
const PLAN: Reparto = { roles: PLAN_PREPARER_ROLES, respaldo: [] }

const REPARTO: Record<string, Reparto> = {
  retirada: SISTEMA,
  clasificacion: SISTEMA,
  reclasificacion: { roles: RECONCILE_ROLES.filter((r) => r !== 'org_admin'), respaldo: ['org_admin'] },
  obligaciones_aceptadas: CUMPLIMIENTO,
  obligaciones_resueltas: CUMPLIMIENTO,
  evaluacion: { roles: PLAN_PREPARER_ROLES, respaldo: GESTION },
  plan: PLAN,
  acciones: PLAN,
  modos_criticos: PLAN,
  revisiones: PLAN,
  plazo_plan: PLAN,
  reevaluacion: PLAN,
  aisia: { roles: ['risk_analyst'], respaldo: ['system_owner', 'compliance_analyst', ...GESTION] },
  doc_fria: { roles: ['risk_analyst'], respaldo: ['system_owner', 'compliance_analyst', ...GESTION] },
  supervision: { roles: ['system_owner'], respaldo: GESTION },
  operacion: { roles: ['system_owner'], respaldo: GESTION },
}

const MOTIVO: Record<string, string> = {
  clasificar: 'Sin clasificar no se sabe qué le exige el AI Act.',
  obligaciones: 'Es el paso previo a evaluar sus riesgos.',
  evaluar: 'De la evaluación sale el plan de tratamiento.',
  tratar: 'Sus riesgos siguen abiertos hasta cerrar el plan.',
  documentar: 'Es lo último para que el sistema quede vigente.',
  vigente: 'Mientras siga pendiente, el sistema no está vigente.',
}

const ESPERAN = 'Otras personas esperan tu decisión para continuar.'

const esSuya = (m: HomeMember, userId: string | null) => userId !== null && (m.userId === userId || m.id === userId)

/** Miembros a los que les toca según sus roles, y cómo nombrarlos. */
function porRoles(roles: readonly string[], ownerProfileId: string | null, members: readonly HomeMember[]) {
  const personas: HomeMember[] = []
  const nombres: string[] = []
  for (const rol of roles) {
    const conRol = members.filter((m) => hasRole(m, rol))
    const designado = rol === 'system_owner' ? conRol.find((m) => m.id === ownerProfileId) : undefined
    const elegidos = designado ? [designado] : conRol
    if (elegidos.length === 0) continue
    personas.push(...elegidos)
    nombres.push(elegidos.length === 1 ? elegidos[0].name : getRoleLabel(rol))
  }
  return { personas, nombres }
}

const NOMBRE_OBJETO = (item: StageItem): string =>
  item.key === 'evaluacion' ? 'la evaluación de riesgos y su plan de tratamiento'
    : item.key === 'plan' ? 'el plan de tratamiento'
      : item.key === 'aisia' ? 'la AISIA'
        : `el documento: ${item.label.replace(/^Documento aprobado: /, '')}`

const CON_APROBACION = (key: string) => key === 'evaluacion' || key === 'plan' || key === 'aisia' || key.startsWith('doc_')

const nombrar = (nombres: readonly string[]) => Array.from(new Set(nombres)).join(' o ')

function taskFor(
  item: StageItem,
  system: HomeSystem,
  members: readonly HomeMember[],
  viewerId: string,
  approvals: readonly HomeApproval[],
): { task: HomeTask; approvalId: string | null } {
  const base = { key: item.key, step: item.step, action: item.action, href: item.href }

  const aprobacion = CON_APROBACION(item.key) ? approvals.find((a) => a.href === item.href) : undefined
  if (aprobacion) {
    const que = NOMBRE_OBJETO(item)
    const action = !aprobacion.mine ? `Pendiente de aprobación: ${que}`
      : aprobacion.consultation ? `Emitir tu dictamen sobre ${que}` : `Decidir si se aprueba ${que}`
    return {
      approvalId: aprobacion.id,
      task: {
        ...base, action, href: aprobacion.mine ? '/aprobaciones' : item.href,
        who: aprobacion.mine ? 'Tú' : aprobacion.approver, mine: aprobacion.mine, unassigned: false,
      },
    }
  }

  // Enviado, pero sin una solicitud abierta que se pueda leer: no se atribuye a quien prepara.
  if (item.key === 'evaluacion' && item.action.startsWith('Pendiente de aprobación')) {
    return { approvalId: null, task: { ...base, who: 'Quien aprueba el plan', mine: false, unassigned: false } }
  }

  // Con la evaluación enviada, lo que falta es su plan (B07).
  const reparto = item.key === 'evaluacion' && item.href.endsWith('/plan') ? PLAN : REPARTO[item.key] ?? SISTEMA
  let personas: HomeMember[] = []
  let nombres: string[] = []
  const nominales = item.key === 'acciones' ? system.actionOwnerUserIds
    : item.key === 'evaluacion' && system.evaluatorUserId ? [system.evaluatorUserId] : []
  for (const userId of nominales) {
    const m = members.find((x) => esSuya(x, userId))
    if (m) { personas.push(m); nombres.push(m.name) }
  }
  // Sin persona concreta, o con alguna mitigación sin responsable: por roles.
  if (personas.length === 0 || personas.length < nominales.length) {
    const r = porRoles(reparto.roles, system.ownerProfileId, members)
    personas = [...personas, ...r.personas]
    nombres = [...nombres, ...r.nombres]
  }
  if (personas.length === 0) ({ personas, nombres } = porRoles(reparto.respaldo, system.ownerProfileId, members))

  const mine = personas.some((m) => m.id === viewerId)
  // Sin miembros no se ha podido leer el equipo: se nombra el rol, no «Sin asignar».
  const who = mine ? 'Tú'
    : nombres.length > 0 ? nombrar(nombres)
      : members.length === 0 ? nombrar(reparto.roles.map(getRoleLabel))
        : `Sin asignar: falta un ${nombrar(reparto.roles.map(getRoleLabel))}`
  return { approvalId: null, task: { ...base, who, mine, unassigned: personas.length === 0 && members.length > 0 } }
}

/** Lo que se puede hacer ya en el sistema: lo del paso actual y lo vencido. */
function doable(stage: SystemStage): StageItem[] {
  if (!stage.next) return []
  const actual = stage.steps.find((s) => s.current)?.items.filter((i) => !i.done && !i.optional && !i.notYet) ?? []
  const vistos = new Set<string>()
  return [stage.next, ...actual, ...stage.alerts].filter((i) => !vistos.has(i.key) && vistos.add(i.key))
}

/**
 * Quién actúa en el recorrido de la organización: el responsable de la cláusula
 * o, si no tiene o su rol no le deja completarla, el Responsable del SGAI. El respaldo son roles que también
 * pueden hacerlo.
 */
const ISO_ROLES: Reparto = { roles: ['sgai_manager'], respaldo: ['compliance_analyst', 'org_admin'] }
/** Convocar la revisión no está al alcance del Analista de cumplimiento. */
const ISO_REVISION: Reparto = { roles: ['sgai_manager'], respaldo: ['org_admin'] }

function isoTaskFor(item: IsoItem, stepLabel: string, members: readonly HomeMember[], viewerId: string, approvals: readonly HomeApproval[]): { task: IsoTask; approvalId: string | null } {
  const base = { key: item.key, step: stepLabel, action: item.action, href: item.href }
  if (item.key === 'soa_aprobada' && item.action.startsWith('Pendiente de aprobación')) {
    const a = approvals.find((x) => x.href === SOA_HREF)
    const action = !a?.mine ? item.action
      : a.consultation ? 'Emitir tu dictamen sobre la Declaración de Aplicabilidad' : 'Decidir si se aprueba la Declaración de Aplicabilidad'
    return {
      approvalId: a?.id ?? null,
      task: { ...base, action, href: a?.mine ? '/aprobaciones' : item.href, who: a?.mine ? 'Tú' : a?.approver ?? 'Quien aprueba la Declaración', mine: !!a?.mine, unassigned: false },
    }
  }
  const reparto = item.step === 'revision' ? ISO_REVISION : ISO_ROLES
  const responsable = members.find((m) => esSuya(m, item.ownerUserId) && hasAnyRole(m, [...ISO_ROLES.roles, ...ISO_ROLES.respaldo]))
  let { personas, nombres } = responsable ? { personas: [responsable], nombres: [responsable.name] } : porRoles(reparto.roles, null, members)
  if (personas.length === 0) ({ personas, nombres } = porRoles(reparto.respaldo, null, members))
  const mine = personas.some((m) => m.id === viewerId)
  const falta = nombrar(reparto.roles.map(getRoleLabel))
  return {
    approvalId: null,
    task: {
      ...base, mine, unassigned: personas.length === 0 && members.length > 0,
      who: mine ? 'Tú' : nombres.length > 0 ? nombrar(nombres) : members.length === 0 ? falta : `Sin asignar: falta un ${falta}`,
    },
  }
}

export function buildHomeView(input: {
  systems: readonly HomeSystem[]
  members: readonly HomeMember[]
  viewerId: string
  approvals: readonly HomeApproval[]
  iso?: IsoJourney | null
}): HomeView {
  const activos = input.systems.filter((s) => s.stage.kind !== 'retirado')
  const usadas = new Set<string>()

  const filas = activos.map((system) => {
    const tareas = doable(system.stage).map((item) => ({
      item, ...taskFor(item, system, input.members, input.viewerId, input.approvals),
    }))
    // Lo propio primero, aunque el paso tenga antes algo de otra persona.
    const elegida = tareas.find((t) => t.task.mine) ?? tareas[0] ?? null
    if (elegida?.task.mine && elegida.approvalId) usadas.add(elegida.approvalId)
    const row: HomeRow = {
      id: system.id, name: system.name, status: system.status, level: system.level,
      progress: stageProgress(system.stage),
      task: elegida?.task ?? null,
      tasks: tareas.map((t) => t.task),
      alert: alertText(system.stage, elegida?.item.key ?? null),
    }
    return { system, row, item: elegida?.item ?? null }
  })

  // Primero lo propio, después lo que espera a otros y al final lo que no pide nada.
  const grupo = (f: (typeof filas)[number]) => (f.row.task ? (f.row.task.mine ? 0 : 1) : 2)
  filas.sort((a, b) => grupo(a) - grupo(b) || compareBacklog(a.system, b.system))

  let iso: HomeIso | null = null
  if (input.iso) {
    const journey = input.iso
    const tareas = isoDoable(journey).map((i) =>
      isoTaskFor(i, journey.steps.find((s) => s.key === i.step)!.label, input.members, input.viewerId, input.approvals))
    const elegida = tareas.find((t) => t.task.mine) ?? tareas[0] ?? null
    if (elegida?.task.mine && elegida.approvalId) usadas.add(elegida.approvalId)
    iso = {
      progress: isoProgress(journey), task: elegida?.task ?? null, tasks: tareas.map((t) => t.task),
      alert: journey.alerts.find((a) => a.key !== elegida?.task.key)?.action ?? null,
    }
  }
  const isoMio = iso?.task?.mine ? iso.task : null

  const mias = filas.filter((f) => f.row.task?.mine)
  const primera = mias[0]
  const otherApprovals = input.approvals.filter((a) => a.mine && !usadas.has(a.id)).length
  const exigibles = activos.filter((s) => !(s.stage.kind === 'recorrido' && s.stage.terminal))

  const nextUp: HomeView['nextUp'] = primera
    ? {
        system: primera.system.name,
        action: primera.row.task!.action,
        reason: primera.row.task!.href === '/aprobaciones' ? ESPERAN : primera.system.stage.kind === 'prohibida'
          ? 'Mientras tanto no se puede poner en servicio ni utilizar en la UE.'
          : MOTIVO[primera.item!.step] ?? '',
        href: primera.row.task!.href,
        cta: primera.row.task!.href === '/aprobaciones' ? 'Ir a la aprobación' : 'Continuar',
      }
    : isoMio
      ? {
          system: 'ISO 42001',
          action: isoMio.action,
          reason: isoMio.href === '/aprobaciones' ? ESPERAN : 'Es lo siguiente para completar el sistema de gestión de la organización.',
          href: isoMio.href,
          cta: isoMio.href === '/aprobaciones' ? 'Ir a la aprobación' : 'Continuar',
        }
    : otherApprovals > 0
      ? {
          system: 'Aprobaciones',
          action: otherApprovals === 1 ? 'Decidir una aprobación pendiente' : `Decidir ${otherApprovals} aprobaciones pendientes`,
          reason: ESPERAN,
          href: '/aprobaciones',
          cta: 'Ver aprobaciones',
        }
      : null

  return {
    rows: filas.map((f) => f.row),
    iso,
    nextUp,
    mineCount: mias.length + (isoMio ? 1 : 0) + otherApprovals,
    othersCount: filas.filter((f) => f.row.task && !f.row.task.mine).length,
    vigentes: exigibles.filter((s) => s.stage.current === 'vigente' && s.stage.vigente).length,
    exigibles: exigibles.length,
    otherApprovals,
  }
}

/** Título y subtítulo de Inicio. */
export function homeHeadline(v: Pick<HomeView, 'mineCount' | 'othersCount'>): { title: string; subtitle: string } {
  const otros = v.othersCount
  return {
    title: v.mineCount === 0 ? 'No tienes nada pendiente' : v.mineCount === 1 ? 'Una cosa depende de ti' : `${v.mineCount} cosas dependen de ti`,
    subtitle: otros === 0
      ? 'Ningún sistema espera a otras personas.'
      : `${otros === 1 ? 'Un sistema espera' : `${otros} sistemas esperan`} a otras personas.`,
  }
}
