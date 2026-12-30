// Recorrido de ISO 42001: pasos, avisos, quién actúa y su sitio en Inicio y Mi trabajo (rediseño, fase 6).
import { test } from 'node:test'
import assert from 'node:assert/strict'

import { buildHomeView, type HomeApproval, type HomeMember } from '../lib/evaluation-status/home'
import { ISO_STEPS, isoDoable, isoJourney, isoProgress, SOA_HREF, type IsoFacts } from '../lib/iso/journey'
import { SGAI_CLAUSES } from '../lib/iso/management-system'
import type { TaskRow } from '../lib/tasks/types'
import { buildWorkSteps } from '../lib/tasks/work'

const AHORA = '2026-12-29T10:00:00Z'
const soa: IsoFacts['soa'] = { initialized: true, status: 'approved', applicable: 30, applicableUnjustified: 0, excludedUnjustified: 0, nextReviewDate: '2027-06-01' }
const clausulas = (sin: string[] = []): IsoFacts['clauses'] =>
  SGAI_CLAUSES.filter((c) => !sin.includes(c)).map((code) => ({ code, status: 'resolved', dueDate: null, ownerUserId: null }))
const completo: IsoFacts = { scopeText: 'Toda la organización', inScopeSystems: 3, soa, clauses: clausulas(), lastManagementReviewAt: '2026-11-01T10:00:00Z' }
const nada: IsoFacts = { scopeText: ' ', inScopeSystems: 0, soa: { ...soa, initialized: false, status: 'draft', applicable: 0, nextReviewDate: null }, clauses: [], lastManagementReviewAt: null }
const ver = (x: Partial<IsoFacts> = {}) => isoJourney({ ...completo, ...x }, AHORA)

test('cada cláusula está en un paso y solo en uno', () => {
  assert.deepEqual([...ISO_STEPS.flatMap((s) => s.clauses)].sort(), [...SGAI_CLAUSES].sort())
})

test('sin nada registrado empieza por el alcance; con todo, está completo', () => {
  const j = isoJourney(nada, AHORA)
  assert.equal(j.label, 'Paso 1 de 6 · Contexto y alcance')
  assert.equal(j.next?.key, 'alcance_texto')
  assert.equal(j.alerts.length, 0)
  assert.ok(j.steps.every((s) => !s.done))
  assert.equal(ver().label, 'Recorrido completo')
  assert.equal(ver().next, null)
  assert.deepEqual(new Set(isoProgress(ver()).segments), new Set(['hecho']))
})

test('el paso actual es el primero sin completar, aunque haya otros adelantados', () => {
  const j = ver({ clauses: clausulas(['ISO42001-5.3', 'ISO42001-9.2']) })
  assert.equal(j.current, 'politica')
  assert.deepEqual(j.steps.filter((s) => s.done).map((s) => s.key), ['alcance', 'declaracion', 'clausulas', 'revision'])
  assert.equal(j.next?.key, 'ISO42001-5.3')
})

test('el primer paso pide también sus cláusulas', () => {
  const j = ver({ clauses: clausulas(['ISO42001-4.2']) })
  assert.equal(j.current, 'alcance')
  assert.equal(j.next?.key, 'ISO42001-4.2')
})

test('la Declaración: empezar, justificar, enviar y esperar la aprobación', () => {
  const paso = (x: Partial<IsoFacts['soa']>) => ver({ soa: { ...soa, status: 'draft', ...x } }).next?.action
  assert.equal(paso({ initialized: false, applicable: 0 }), 'Empezar la Declaración de Aplicabilidad')
  assert.equal(paso({ applicable: 0 }), 'Decidir qué controles del Anexo A aplican')
  assert.equal(paso({ applicableUnjustified: 1 }), 'Justificar 1 control aplicable')
  assert.equal(paso({}), 'Enviar la Declaración a revisión')
  assert.match(paso({ status: 'under_review' })!, /^Pendiente de aprobación/)
})

test('los controles excluidos sin justificar se avisan sin bloquear', () => {
  const j = ver({ soa: { ...soa, excludedUnjustified: 8 } })
  assert.equal(j.current, null)
  assert.ok(j.steps[2]!.items.some((i) => i.optional && /8 controles/.test(i.action)))
  assert.equal(isoDoable(j).length, 0)
})

test('lo vencido avisa y no hace retroceder', () => {
  const j = ver({ lastManagementReviewAt: '2025-11-01T10:00:00Z', soa: { ...soa, nextReviewDate: '2026-12-01' } })
  assert.equal(j.current, null)
  assert.equal(j.label, 'Recorrido completo, con algo vencido')
  assert.deepEqual(j.alerts.map((a) => a.key), ['revision_vencida', 'soa_revision'])
  assert.equal(j.next?.key, 'revision_vencida')
  // Hoy no está vencido.
  assert.equal(ver({ soa: { ...soa, nextReviewDate: '2026-12-29' } }).alerts.length, 0)
})

test('una cláusula vencida del paso actual no sale dos veces', () => {
  const j = ver({ clauses: [...clausulas(['ISO42001-9.2']), { code: 'ISO42001-9.2', status: 'in_progress', dueDate: '2026-12-01', ownerUserId: null }] })
  assert.equal(j.alerts.length, 1)
  assert.equal(isoDoable(j).length, 1)
})

const m = (id: string, roles: string[]): HomeMember => ({ id, userId: `u-${id}`, name: `Persona ${id}`, role: roles[0], roles })
const equipo = [m('admin', ['org_admin']), m('sgai', ['sgai_manager']), m('analista', ['compliance_analyst']), m('lector', ['viewer'])]
const inicio = (viewerId: string, x: Partial<IsoFacts>, approvals: HomeApproval[] = [], members = equipo) =>
  buildHomeView({ systems: [], members, viewerId, approvals, iso: ver(x) })

test('actúa el responsable de la cláusula o, sin él, el Responsable del SGAI', () => {
  const sin = { clauses: clausulas(['ISO42001-9.2']) }
  assert.equal(inicio('sgai', sin).mineCount, 1)
  assert.equal(inicio('sgai', sin).nextUp?.system, 'ISO 42001')
  assert.equal(inicio('admin', sin).mineCount, 0)
  assert.equal(inicio('lector', sin).iso?.task?.who, 'Persona sgai')
  const de = (ownerUserId: string): Partial<IsoFacts> => ({ clauses: [...clausulas(['ISO42001-9.2']), { code: 'ISO42001-9.2', status: 'pending', dueDate: null, ownerUserId }] })
  assert.equal(inicio('analista', de('u-analista')).mineCount, 1)
  assert.equal(inicio('sgai', de('u-analista')).mineCount, 0)
  // Un responsable que solo consulta no puede completarla: no se le dice que le toca.
  assert.equal(inicio('lector', de('u-lector')).mineCount, 0)
  assert.equal(inicio('sgai', de('u-lector')).mineCount, 1)
  // Sin Responsable del SGAI, los roles que también pueden hacerlo.
  assert.equal(inicio('analista', sin, [], equipo.filter((p) => p.id !== 'sgai')).mineCount, 1)
})

test('la aprobación de la Declaración es de quien decide y no se cuenta dos veces', () => {
  const x: Partial<IsoFacts> = { soa: { ...soa, status: 'under_review' } }
  const ap = (mine: boolean): HomeApproval => ({ id: 'p1', href: SOA_HREF, approver: 'Comité de IA', consultation: false, mine })
  assert.equal(inicio('sgai', x, [ap(false)]).mineCount, 0)
  assert.equal(inicio('sgai', x, [ap(false)]).iso?.task?.who, 'Comité de IA')
  const v = inicio('admin', x, [ap(true)])
  assert.equal(v.mineCount, 1)
  assert.equal(v.nextUp?.href, '/aprobaciones')
})

test('sin recorrido, Inicio no muestra ISO 42001', () => {
  assert.equal(buildHomeView({ systems: [], members: equipo, viewerId: 'sgai', approvals: [] }).iso, null)
})

test('Mi trabajo: muchas cláusulas del mismo paso y persona van en una línea', () => {
  const codigos = ISO_STEPS[3]!.clauses
  const v = inicio('sgai', { clauses: clausulas([...codigos]) })
  assert.deepEqual(buildWorkSteps([], [], 'sgai', v.iso).mine.map((p) => [p.action, p.href]),
    [[`Completar ${codigos.length} cláusulas`, '/plantillas/sgai-iso42001?paso=clausulas']])
  const pocas = inicio('sgai', { clauses: clausulas(codigos.slice(0, 4)) })
  assert.equal(buildWorkSteps([], [], 'sgai', pocas.iso).mine.length, 4)
})

test('Mi trabajo: los pasos de ISO 42001, sin repetir la revisión que ya tiene tarea', () => {
  const v = inicio('sgai', { clauses: clausulas(['ISO42001-9.3']) })
  assert.deepEqual(buildWorkSteps([], [], 'sgai', v.iso).mine.map((p) => [p.systemName, p.step]), [['ISO 42001', 'Revisión por la dirección']])
  const tarea = { id: 't', source_type: 'management_review', assignee_id: 'sgai', status: 'todo', system_id: null } as TaskRow
  assert.equal(buildWorkSteps([], [tarea], 'sgai', v.iso).mine.length, 0)
  assert.equal(buildWorkSteps([], [{ ...tarea, assignee_id: 'admin' }], 'sgai', v.iso).mine.length, 1)
})
