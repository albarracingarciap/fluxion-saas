/**
 * Recorrido de ISO/IEC 42001: los seis pasos (rediseño, fase 6).
 *
 * Contexto y alcance · Liderazgo y política · Declaración de Aplicabilidad ·
 * Cláusulas 6 a 10 · Auditoría interna · Revisión por la dirección. Es de la organización, no de un
 * sistema. El paso actual es el primero sin completar; los demás se pueden
 * adelantar. No se guarda: se calcula con lo ya registrado.
 *   - Contexto y alcance: además de sus cláusulas, el alcance descrito en la
 *     Declaración y con algún sistema dentro.
 *   - Declaración: aprobada en su circuito. Los controles excluidos sin
 *     justificar se avisan y no bloquean, igual que al enviarla a revisión.
 *   - Lo demás: sus cláusulas están resueltas, que es decisión de una persona.
 *   - Lo vencido no hace retroceder: se avisa en cualquier paso.
 *
 * Reparte las 27 cláusulas de los capítulos 4 a 10 (C-03).
 *
 * Es la única fuente de la pantalla, de Inicio y de Mi trabajo. Módulo puro.
 */

import type { StageProgress } from '../evaluation-status/stages'
import { managementReviewDue } from './management-review'
import { SGAI_CLAUSE_INFO, type SgaiClause, type SgaiStatus } from './management-system'

export type IsoStepKey = 'alcance' | 'politica' | 'declaracion' | 'clausulas' | 'auditoria' | 'revision'

export const ISO_STEPS: ReadonlyArray<{ key: IsoStepKey; label: string; help: string; clauses: readonly SgaiClause[] }> = [
  { key: 'alcance', label: 'Contexto y alcance', help: 'En qué entorno trabaja la organización, quién tiene interés en ello y qué sistemas y actividades entran en el sistema de gestión.', clauses: ['ISO42001-4.1', 'ISO42001-4.2', 'ISO42001-4.3', 'ISO42001-4.4'] },
  { key: 'politica', label: 'Liderazgo y política', help: 'El compromiso de la dirección, la política de IA y quién responde de qué.', clauses: ['ISO42001-5.1', 'ISO42001-5.2', 'ISO42001-5.3'] },
  { key: 'declaracion', label: 'Declaración de Aplicabilidad', help: 'Qué controles del Anexo A aplican, por qué y en qué estado están.', clauses: [] },
  {
    key: 'clausulas', label: 'Cláusulas 6 a 10', help: 'Lo que la norma pide para planificar, operar, medir y corregir. La auditoría y la revisión tienen su propio paso.',
    clauses: [
      'ISO42001-6.1.1', 'ISO42001-6.1.2', 'ISO42001-6.1.3', 'ISO42001-6.1.4', 'ISO42001-6.2', 'ISO42001-6.3',
      'ISO42001-7.1', 'ISO42001-7.2', 'ISO42001-7.3', 'ISO42001-7.4', 'ISO42001-7.5',
      'ISO42001-8.1', 'ISO42001-8.2', 'ISO42001-8.3', 'ISO42001-8.4', 'ISO42001-9.1', 'ISO42001-10.1', 'ISO42001-10.2',
    ],
  },
  { key: 'auditoria', label: 'Auditoría interna', help: 'Comprueba que lo declarado se cumple.', clauses: ['ISO42001-9.2'] },
  { key: 'revision', label: 'Revisión por la dirección', help: 'La dirección revisa los resultados y decide las mejoras, al menos una vez cada 12 meses.', clauses: ['ISO42001-9.3'] },
]

export const isoStepOf = (value: string | null | undefined): IsoStepKey | null => ISO_STEPS.find((s) => s.key === value)?.key ?? null

export const ISO_HREF = '/plantillas/sgai-iso42001'
export const SOA_HREF = '/plantillas/soa-iso42001'

export type IsoFacts = {
  scopeText: string
  inScopeSystems: number
  soa: {
    initialized: boolean
    status: 'draft' | 'under_review' | 'approved'
    applicable: number
    /** Aplicables sin justificación: impiden enviarla a revisión. */
    applicableUnjustified: number
    excludedUnjustified: number
    nextReviewDate: string | null
  }
  /** Solo las que tienen fila; sin ella, la cláusula está pendiente. */
  clauses: ReadonlyArray<{ code: string; status: SgaiStatus; dueDate: string | null; ownerUserId: string | null }>
  lastManagementReviewAt: string | null
}

export type IsoItem = {
  key: string
  step: IsoStepKey
  label: string
  action: string
  done: boolean
  /** Falta algo anterior del mismo paso. Nunca va con `done`. */
  notYet: boolean
  /** Se muestra, pero no bloquea el paso. */
  optional: boolean
  href: string
  /** Responsable de la cláusula, si lo tiene. */
  ownerUserId: string | null
}

export type IsoStep = { key: IsoStepKey; number: number; label: string; help: string; clauses: readonly SgaiClause[]; done: boolean; current: boolean; items: IsoItem[] }

export type IsoJourney = {
  /** Null: los seis pasos están completos. */
  current: IsoStepKey | null
  label: string
  steps: IsoStep[]
  /** Lo vencido, en cualquier paso. */
  alerts: IsoItem[]
  next: IsoItem | null
}

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`
const fecha = (iso: string) => iso.slice(0, 10).split('-').reverse().join('/')

type ItemInput = Pick<IsoItem, 'key' | 'label' | 'action' | 'done' | 'href'> & Partial<Pick<IsoItem, 'notYet' | 'optional' | 'ownerUserId'>>
const item = (step: IsoStepKey, { notYet = false, optional = false, ownerUserId = null, ...i }: ItemInput): IsoItem =>
  ({ ...i, step, notYet, optional, ownerUserId, done: i.done && !notYet })

export const clauseHref = (step: IsoStepKey, code: string) => `${ISO_HREF}?paso=${step}&clausula=${code}`

/** Del enlace de una cláusula al de su paso. */
export const clauseStepHref = (href: string) => href.replace(/&clausula=.*$/, '')

function soaItems(soa: IsoFacts['soa']): IsoItem[] {
  const aprobada = soa.status === 'approved'
  const enviada = soa.status === 'under_review'
  const decididos = soa.applicable > 0 && soa.applicableUnjustified === 0
  const items = [
    item('declaracion', {
      key: 'soa_controles', label: 'Controles que aplican, decididos y justificados', href: SOA_HREF,
      action: !soa.initialized ? 'Empezar la Declaración de Aplicabilidad'
        : soa.applicable === 0 ? 'Decidir qué controles del Anexo A aplican'
          : `Justificar ${plural(soa.applicableUnjustified, 'control aplicable', 'controles aplicables')}`,
      // Aprobada o enviada, ya no se edita: lo decidido es lo que se aprueba.
      done: aprobada || enviada || decididos,
    }),
    item('declaracion', {
      key: 'soa_aprobada', label: 'Declaración aprobada', href: SOA_HREF, done: aprobada,
      action: enviada ? 'Pendiente de aprobación: la Declaración de Aplicabilidad' : 'Enviar la Declaración a revisión',
      notYet: !aprobada && !enviada && !decididos,
    }),
  ]
  if (soa.initialized && soa.excludedUnjustified > 0) {
    items.push(item('declaracion', {
      key: 'soa_exclusiones', label: 'Controles excluidos, justificados', href: SOA_HREF, done: false, optional: true,
      action: `Justificar por qué no ${soa.excludedUnjustified === 1 ? 'aplica 1 control' : `aplican ${soa.excludedUnjustified} controles`} (ISO/IEC 42001, §6.1.3)`,
    }))
  }
  return items
}

export function isoJourney(f: IsoFacts, nowIso: string): IsoJourney {
  const hoy = nowIso.slice(0, 10)
  const fila = new Map(f.clauses.map((c) => [c.code, c]))
  const clausulas = (step: IsoStepKey, codes: readonly SgaiClause[]) => codes.map((code) => {
    const { clause, title } = SGAI_CLAUSE_INFO[code]
    const c = fila.get(code)
    return item(step, {
      key: code, label: `${title} (${clause})`, action: `Completar: ${title} (${clause})`,
      done: c?.status === 'resolved', href: clauseHref(step, code), ownerUserId: c?.ownerUserId ?? null,
    })
  })

  const porPaso: Record<IsoStepKey, IsoItem[]> = {
    alcance: [
      item('alcance', { key: 'alcance_texto', label: 'Alcance descrito', action: 'Describir el alcance del sistema de gestión', done: f.scopeText.trim() !== '', href: `${ISO_HREF}?paso=alcance` }),
      item('alcance', { key: 'alcance_sistemas', label: 'Sistemas de IA dentro del alcance', action: 'Incluir algún sistema de IA en el alcance', done: f.inScopeSystems > 0, href: `${ISO_HREF}?paso=alcance` }),
      ...clausulas('alcance', ISO_STEPS[0].clauses),
    ],
    politica: clausulas('politica', ISO_STEPS[1].clauses),
    declaracion: soaItems(f.soa),
    clausulas: clausulas('clausulas', ISO_STEPS[3].clauses),
    auditoria: clausulas('auditoria', ISO_STEPS[4].clauses),
    revision: clausulas('revision', ISO_STEPS[5].clauses),
  }

  const falta = (key: IsoStepKey) => porPaso[key].filter((i) => !i.done && !i.optional)
  const current = ISO_STEPS.find((s) => falta(s.key).length > 0)?.key ?? null
  const steps: IsoStep[] = ISO_STEPS.map((s, i) => ({
    ...s, number: i + 1, items: porPaso[s.key], done: falta(s.key).length === 0, current: s.key === current,
  }))

  const alerts: IsoItem[] = []
  if (f.lastManagementReviewAt) {
    const { dueDate } = managementReviewDue(f.lastManagementReviewAt, nowIso)
    if (dueDate < hoy) alerts.push(item('revision', {
      key: 'revision_vencida', label: 'Revisión por la dirección en plazo', done: false, href: `${ISO_HREF}?paso=revision`,
      action: `Celebrar la revisión por la dirección: venció el ${fecha(dueDate)}`,
    }))
  }
  if (f.soa.status === 'approved' && f.soa.nextReviewDate && f.soa.nextReviewDate < hoy) {
    alerts.push(item('declaracion', {
      key: 'soa_revision', label: 'Declaración revisada en plazo', done: false, href: SOA_HREF,
      action: `Revisar la Declaración de Aplicabilidad: su revisión venció el ${fecha(f.soa.nextReviewDate)}`,
    }))
  }
  for (const s of ISO_STEPS) {
    for (const code of s.clauses) {
      const c = fila.get(code)
      if (!c?.dueDate || c.status === 'resolved' || c.dueDate >= hoy) continue
      const { clause, title } = SGAI_CLAUSE_INFO[code]
      alerts.push(item(s.key, {
        // La misma clave que en su paso: es la misma tarea, con su fecha pasada.
        key: code, label: `${title} (${clause})`, done: false, href: clauseHref(s.key, code), ownerUserId: c.ownerUserId,
        action: `Completar: ${title} (${clause}), venció el ${fecha(c.dueDate)}`,
      }))
    }
  }

  const pendientes = current ? falta(current) : []
  const numero = ISO_STEPS.findIndex((s) => s.key === current) + 1
  return {
    current,
    label: current ? `Paso ${numero} de ${ISO_STEPS.length} · ${ISO_STEPS[numero - 1].label}`
      : alerts.length > 0 ? 'Recorrido completo, con algo vencido' : 'Recorrido completo',
    steps,
    alerts,
    next: pendientes.find((i) => !i.notYet) ?? pendientes[0] ?? alerts[0] ?? null,
  }
}

/** Lo que se puede hacer ya: lo del paso actual y lo vencido. */
export function isoDoable(j: IsoJourney): IsoItem[] {
  const actual = j.steps.find((s) => s.current)?.items.filter((i) => !i.done && !i.optional && !i.notYet) ?? []
  const vistos = new Set<string>()
  return [...actual, ...j.alerts].filter((i) => !vistos.has(i.key) && vistos.add(i.key))
}

/** Resumen para Inicio, con la misma barra que los sistemas. */
export function isoProgress(j: IsoJourney): Pick<StageProgress, 'label' | 'segments'> {
  return { label: j.label, segments: j.steps.map((s) => (s.done ? 'hecho' : s.current ? 'actual' : 'pendiente')) }
}
