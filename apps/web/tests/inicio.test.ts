// Inicio: quién actúa, lo que depende de quien mira y lo que vence (rediseño, fase 4).
import { test } from 'node:test'
import assert from 'node:assert/strict'

import { buildDeadlines, formatDeadline, type DeadlineInput } from '../lib/dashboard/deadlines'
import { buildHomeView, homeHeadline, type HomeApproval, type HomeMember, type HomeSystem } from '../lib/evaluation-status/home'
import { stageProgress, systemStage, type SystemStageFacts } from '../lib/evaluation-status/stages'

const vigente: SystemStageFacts = {
  systemId: 's1', status: 'produccion', scope: 'in_scope', level: 'limited', reviewPending: false,
  suggestedObligations: 0, openObligations: 0, evaluationApproved: true, planApproved: true,
  evaluation: { id: 'e1', state: 'approved' }, planStatus: 'closed', aisiaApproved: true, requiredDocuments: [],
  oversightDesignated: true, openActions: 0, untreatedSevereModes: 0, expiredEvidences: 0, overdueReviews: 0, planDeadlineOverdue: false,
}
const sinEvaluar: Partial<SystemStageFacts> = { evaluationApproved: false, planApproved: false, evaluation: null, planStatus: null }
const sistema = (id: string, cambios: Partial<SystemStageFacts>, extra: Partial<HomeSystem> = {}): HomeSystem => {
  const f = { ...vigente, ...cambios, systemId: id }
  return { id, name: id, status: f.status!, level: f.level, stage: systemStage(f), ownerProfileId: null, evaluatorUserId: null, actionOwnerUserIds: [], ...extra }
}
const m = (id: string, roles: string[]): HomeMember => ({ id, userId: `u-${id}`, name: `Persona ${id}`, role: roles[0], roles })
const equipo = [m('admin', ['org_admin']), m('sgai', ['sgai_manager']), m('resp1', ['system_owner']), m('resp2', ['system_owner']), m('riesgos', ['risk_analyst']), m('lector', ['viewer'])]
const ver = (systems: HomeSystem[], viewerId: string, approvals: HomeApproval[] = [], members = equipo) => buildHomeView({ systems, members, viewerId, approvals })

test('evaluar riesgos: le toca al analista y al responsable designado, no a otro responsable ni al administrador', () => {
  const s = [sistema('A', sinEvaluar, { ownerProfileId: 'resp1' })]
  for (const [quien, mio] of [['riesgos', true], ['resp1', true], ['resp2', false], ['admin', false], ['lector', false]] as const) {
    assert.equal(ver(s, quien).rows[0].task!.mine, mio, quien)
  }
  assert.equal(ver(s, 'lector').rows[0].task!.who, 'Persona riesgos o Persona resp1')
})

test('sin responsable designado cuenta cualquiera con el rol, y se nombra el rol', () => {
  const v = ver([sistema('A', { ...sinEvaluar, level: 'pending', scope: 'pending' })], 'resp2')
  assert.equal(v.rows[0].task!.who, 'Tú')
  assert.equal(ver([sistema('A', { ...sinEvaluar, level: 'pending', scope: 'pending' })], 'lector').rows[0].task!.who, 'Responsable del sistema')
})

test('una evaluación empezada es de quien la empezó', () => {
  const s = [sistema('A', { ...sinEvaluar, evaluation: { id: 'e1', state: 'draft' } }, { evaluatorUserId: 'u-resp2' })]
  assert.equal(ver(s, 'resp2').mineCount, 1)
  assert.equal(ver(s, 'riesgos').mineCount, 0)
})

test('las mitigaciones son de sus responsables; las que no tienen, de quien prepara el plan', () => {
  const abiertas = { planStatus: 'in_progress', openActions: 2 }
  const conDuenos = [sistema('A', abiertas, { actionOwnerUserIds: ['u-admin', 'u-sgai'] })]
  assert.equal(ver(conDuenos, 'admin').mineCount, 1)
  assert.equal(ver(conDuenos, 'riesgos').mineCount, 0)
  assert.equal(ver([sistema('A', abiertas, { actionOwnerUserIds: ['u-admin', null] })], 'riesgos').mineCount, 1)
})

test('una reclasificación la resuelve quien puede conciliarla', () => {
  const s = [sistema('A', { reviewPending: true }, { ownerProfileId: 'resp1' })]
  assert.equal(ver(s, 'resp1').mineCount, 0)
  assert.equal(ver(s, 'sgai').mineCount, 1)
})

test('respaldo cuando nadie tiene el rol, y aviso si nadie puede hacerlo', () => {
  const soloAdmin = [m('admin', ['org_admin'])]
  assert.equal(ver([sistema('A', sinEvaluar)], 'admin', [], soloAdmin).rows[0].task!.mine, true)
  const plan = ver([sistema('A', { planApproved: false, planStatus: 'draft' })], 'admin', [], soloAdmin).rows[0].task!
  assert.equal(plan.mine, false)
  assert.equal(plan.unassigned, true)
  assert.match(plan.who, /^Sin asignar: falta un Analista de riesgos o Responsable del sistema$/)
  // Si no se ha podido leer el equipo no se afirma que falte nadie.
  assert.equal(ver([sistema('A', sinEvaluar)], 'admin', [], []).rows[0].task!.unassigned, false)
})

test('con la aprobación abierta, actúa quien decide y no quien prepara', () => {
  const s = [sistema('A', { ...sinEvaluar, evaluation: { id: 'e1', state: 'in_review' }, planStatus: 'in_review' })]
  const ap = (mine: boolean): HomeApproval => ({ id: 'p1', href: '/inventario/A/fmea/e1/plan', approver: 'Comité de IA', consultation: false, mine })
  const otro = ver(s, 'riesgos', [ap(false)])
  assert.equal(otro.mineCount, 0)
  assert.equal(otro.rows[0].task!.who, 'Comité de IA')
  const mia = ver(s, 'sgai', [ap(true)])
  assert.equal(mia.nextUp!.href, '/aprobaciones')
  assert.equal(mia.nextUp!.action, 'Decidir si se aprueba la evaluación de riesgos y su plan de tratamiento')
  assert.match(mia.nextUp!.reason, /esperan tu decisión/)
  assert.equal(mia.mineCount, 1, 'no se cuenta dos veces')
  assert.equal(ver(s, 'riesgos').mineCount, 0, 'sin poder leer la solicitud tampoco es de quien prepara')
})

test('las aprobaciones que no son de un paso cuentan aparte', () => {
  const v = ver([sistema('A', {})], 'sgai', [{ id: 'p1', href: '/plantillas/soa-iso42001', approver: 'x', consultation: false, mine: true }])
  assert.equal(v.mineCount, 1)
  assert.equal(v.nextUp!.href, '/aprobaciones')
  assert.equal(ver([sistema('A', {})], 'sgai').nextUp, null)
})

test('lo propio va primero, también dentro de un mismo paso', () => {
  const documentar = sistema('A', { aisiaApproved: false, openObligations: 1 }, { ownerProfileId: 'resp1' })
  assert.match(ver([documentar], 'riesgos').rows[0].task!.action, /AISIA/)
  assert.equal(ver([documentar], 'resp1').rows[0].task!.action, 'Resolver 1 obligación')
  const v = ver([sistema('Z', sinEvaluar), sistema('A', { reviewPending: true }), sistema('M', {})], 'riesgos')
  assert.deepEqual(v.rows.map((r) => r.id), ['Z', 'A', 'M'])
  assert.equal(v.nextUp!.system, 'Z')
  assert.equal(v.othersCount, 1)
})

test('vigentes: no cuentan los retirados ni los que quedan fuera del ámbito', () => {
  const v = ver([
    sistema('A', {}), sistema('B', { expiredEvidences: 1 }), sistema('C', { scope: 'out_of_scope', level: null }),
    sistema('D', { status: 'retirado' }), sistema('E', { level: 'prohibited' }),
  ], 'lector')
  assert.equal(v.vigentes, 1)
  assert.equal(v.exigibles, 3)
  assert.equal(v.rows.some((r) => r.id === 'D'), false)
})

test('títulos de Inicio', () => {
  assert.deepEqual(homeHeadline({ mineCount: 0, othersCount: 0 }), { title: 'No tienes nada pendiente', subtitle: 'Ningún sistema espera a otras personas.' })
  assert.deepEqual(homeHeadline({ mineCount: 1, othersCount: 1 }), { title: 'Una cosa depende de ti', subtitle: 'Un sistema espera a otras personas.' })
  assert.equal(homeHeadline({ mineCount: 3, othersCount: 2 }).title, '3 cosas dependen de ti')
})

test('resumen del recorrido para las tablas', () => {
  const p = stageProgress(sistema('A', { ...sinEvaluar, expiredEvidences: 2 }).stage)
  assert.deepEqual(p.segments, ['hecho', 'hecho', 'hecho', 'actual', 'pendiente', 'hecho', 'pendiente'])
  assert.equal(p.alert, 'Renovar 2 evidencias caducadas')
  const noVigente = stageProgress(sistema('A', { expiredEvidences: 1, overdueReviews: 1 }).stage)
  assert.equal(noVigente.segments[6], 'vencido')
  assert.equal(noVigente.alert, 'Hacer 1 revisión vencida', 'no repite lo que ya es el siguiente paso')
  assert.equal(stageProgress(sistema('A', { status: 'retirado' }).stage).idle, 'Ya no se usa')
  assert.equal(stageProgress(sistema('A', {}).stage).idle, 'Está al día')
})

test('vencimientos: ventana de 30 días, vencidos primero y agrupados', () => {
  const now = new Date('2026-12-29T10:00:00Z')
  const d = (date: string, extra: Partial<DeadlineInput> = {}): DeadlineInput => ({ kind: 'mitigacion', date, href: '/x', subject: 'A', ...extra })
  const r = buildDeadlines([d('2027-01-28'), d('2027-01-29'), d('2026-12-29'), d('2026-12-28'), d('2026-12-28'), d('2026-12-28', { subject: 'B' })], now)
  assert.deepEqual(r.map((x) => [x.date, x.subject, x.count, x.overdue]), [
    ['2026-12-28', 'A', 2, true], ['2026-12-28', 'B', 1, true], ['2026-12-29', 'A', 1, false], ['2027-01-28', 'A', 1, false],
  ])
  assert.equal(r.find((x) => x.count === 2)!.label, '2 mitigaciones del plan')
  // El plazo de un incidente lleva hora: vence en su momento, no al acabar el día.
  assert.equal(buildDeadlines([d('2026-12-29T09:00:00Z', { kind: 'incidente' })], now)[0].overdue, true)
  assert.match(formatDeadline('2027-01-12', now), /2027/)
  assert.doesNotMatch(formatDeadline('2026-12-30', now), /2026/)
})
