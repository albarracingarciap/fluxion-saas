// Mi trabajo: de qué paso sale cada tarea, cuándo se completa sola y qué se muestra (rediseño, fase 5).
import { test } from 'node:test'
import assert from 'node:assert/strict'

import type { HomeRow, HomeTask } from '../lib/evaluation-status/home'
import { closedByOrigin, gapReopened, gapResolved, originDone, taskOrigin, type OriginFact, type OriginTask } from '../lib/tasks/origin'
import { TASK_SOURCE_ORDER, type TaskRow } from '../lib/tasks/types'
import { buildWorkSteps, requestedToOthers, scopeOf, withScope } from '../lib/tasks/work'
import { resolveLocation, visibleTabs, isTabActive } from '../lib/navigation/areas'

const HOY = '2026-12-29'
const tarea = (x: Partial<TaskRow>): TaskRow => ({
  id: 't1', organization_id: 'o', system_id: 's1', title: 'Tarea', description: null, status: 'todo', priority: 'medium',
  source_type: 'manual', source_id: 'x1', assignee_id: 'yo', created_by: null, due_date: null, completed_at: null, tags: [],
  created_at: '2026-12-01T10:00:00+00:00', updated_at: '2026-12-01T10:00:00+00:00', ...x,
})
const hecha = (t: Partial<OriginTask>, f?: OriginFact, excluida = false) => originDone(tarea(t as Partial<TaskRow>), f, HOY, excluida)

test('todas las tareas con origen llevan a su paso; las manuales, a ninguno', () => {
  for (const source_type of TASK_SOURCE_ORDER) {
    const o = taskOrigin(tarea({ source_type }))
    if (source_type === 'manual') assert.equal(o, null)
    else assert.ok(o?.href && o.step, source_type)
  }
})

test('el enlace lleva a la acción o al modo de fallo concretos', () => {
  assert.equal(taskOrigin(tarea({ source_type: 'treatment_action' }), { kind: 'accion', evaluationId: 'e1', status: 'pending' })?.href, '/inventario/s1/fmea/e1/plan?action=x1')
  assert.equal(taskOrigin(tarea({ source_type: 'treatment_action' }))?.href, '/inventario/s1/fmea')
  const modo: OriginFact = { kind: 'modo', evaluationId: 'e1', status: 'pending', updatedAt: null, action: null }
  assert.equal(taskOrigin(tarea({ source_type: 'fmea_item' }), modo)?.href, '/inventario/s1/fmea/e1/evaluar?item=x1')
  assert.equal(taskOrigin(tarea({ source_type: 'gap' }), { kind: 'control_soa', code: 'A.5.2', status: 'planned', applicable: true })?.href, '/plantillas/soa-iso42001?control=A.5.2')
  assert.equal(taskOrigin(tarea({ source_type: 'gap' }))?.href, '/gaps?focus=x1')
})

test('sin constancia del origen, la tarea no se toca', () => {
  for (const source_type of TASK_SOURCE_ORDER) assert.equal(hecha({ source_type }), false, source_type)
})

test('un gap se completa al resolverlo o excluirlo', () => {
  const gap = { source_type: 'gap' as const }
  assert.equal(hecha(gap, { kind: 'obligacion', status: 'pending' }), false)
  assert.equal(hecha(gap, { kind: 'obligacion', status: 'pending' }, true), true)
  assert.equal(hecha(gap, { kind: 'obligacion', status: 'resolved' }), true)
  assert.equal(hecha(gap, { kind: 'accion', evaluationId: 'e1', status: 'evidence_pending' }), false)
  assert.equal(hecha(gap, { kind: 'accion', evaluationId: 'e1', status: 'completed' }), true)
  assert.equal(hecha(gap, { kind: 'control_soa', code: 'A.2.2', status: 'in_progress', applicable: true }), false)
  assert.equal(hecha(gap, { kind: 'control_soa', code: 'A.2.2', status: 'externalized', applicable: true }), true)
})

test('una evidencia renovada cierra su gap cuando le quedan más de 30 días y está aprobada', () => {
  const con = (status: string, expiresAt: string | null) => hecha({ source_type: 'gap' }, { kind: 'evidencia', status, expiresAt })
  assert.equal(con('valid', '2027-01-28'), false)
  assert.equal(con('valid', '2027-01-29'), true)
  assert.equal(con('valid', null), true)
  assert.equal(con('pending_review', '2027-12-01'), false)
})

test('un gap vuelve solo si consta abierto: lo archivado, cancelado, excluido o desconocido no reabre', () => {
  const vuelve = (f?: OriginFact, excluida = false) => gapReopened(f, HOY, excluida)
  assert.equal(vuelve({ kind: 'obligacion', status: 'pending' }), true)
  assert.equal(vuelve({ kind: 'obligacion', status: 'pending' }, true), false)
  assert.equal(vuelve({ kind: 'obligacion', status: 'pending', archived: true }), false)
  assert.equal(vuelve({ kind: 'accion', evaluationId: 'e1', status: 'cancelled' }), false)
  assert.equal(vuelve({ kind: 'accion', evaluationId: 'e1', status: 'in_progress' }), true)
  assert.equal(vuelve({ kind: 'control_soa', code: 'A.2.2', status: 'planned', applicable: true }), true)
  assert.equal(vuelve({ kind: 'control_soa', code: 'A.2.2', status: 'planned', applicable: false }), false)
  assert.equal(vuelve({ kind: 'evidencia', status: 'valid', expiresAt: '2027-01-28' }), true)
  assert.equal(vuelve({ kind: 'evidencia', status: 'pending_review', expiresAt: '2027-12-01' }), false)
  assert.equal(vuelve(undefined), false)
})

test('ningún gap está resuelto y reabierto a la vez', () => {
  const casos: OriginFact[] = [
    ...['pending', 'in_progress', 'resolved', 'excluded'].map((status) => ({ kind: 'obligacion' as const, status })),
    ...['pending', 'evidence_pending', 'completed', 'accepted', 'cancelled'].flatMap((status) => [
      { kind: 'accion' as const, evaluationId: 'e1', status },
      ...['mitigar', 'aceptar', null].map((option) => ({ kind: 'modo' as const, evaluationId: 'e1', status: 'evaluated', updatedAt: null, action: { option, status } })),
    ]),
    ...['2026-12-01', '2027-01-28', '2027-01-29', null].map((expiresAt) => ({ kind: 'evidencia' as const, status: 'valid', expiresAt })),
  ]
  for (const f of casos) assert.ok(!(gapResolved(f, HOY) && gapReopened(f, HOY)), JSON.stringify(f))
})

test('solo cuenta como cierre automático el último: completarla después a mano lo anula', () => {
  assert.equal(closedByOrigin('2026-12-10T08:00:00+00:00', ['2026-12-10T08:00:01+00:00']), true)
  assert.equal(closedByOrigin('2026-12-12T08:00:00+00:00', ['2026-12-10T08:00:01+00:00']), false)
  assert.equal(closedByOrigin('2026-12-12T08:00:00+00:00', []), false)
  assert.equal(closedByOrigin(null, ['2026-12-10T08:00:01+00:00']), false)
})

test('un modo delegado se completa al evaluarlo después de crear la tarea', () => {
  const con = (status: string, updatedAt: string) => hecha({ source_type: 'fmea_item' }, { kind: 'modo', evaluationId: 'e1', status, updatedAt, action: null })
  assert.equal(con('evaluated', '2026-12-02T09:00:00+00:00'), true)
  assert.equal(con('evaluated', '2026-11-30T09:00:00+00:00'), false)
  assert.equal(con('skipped', '2026-12-02T09:00:00+00:00'), false)
})

test('de un requerimiento solo se cierra la tarea de responder', () => {
  const f: OriginFact = { kind: 'requerimiento', status: 'answered' }
  assert.equal(hecha({ source_type: 'authority_request', title: 'Responder al requerimiento REQ-1 (AESIA)' }, f), true)
  assert.equal(hecha({ source_type: 'authority_request', title: 'Reunir los registros' }, f), false)
  assert.equal(hecha({ source_type: 'authority_request', title: 'Responder al requerimiento REQ-1 (AESIA)' }, { ...f, status: 'in_progress' }), false)
})

const paso = (x: Partial<HomeTask>): HomeTask => ({ key: 'evaluacion', step: 'evaluar', action: 'Empezar', href: '/x', who: 'Tú', mine: true, unassigned: false, ...x })
const fila = (tasks: HomeTask[]) => ({ id: 's1', name: 'Chat', tasks }) as unknown as HomeRow

test('los pasos se separan entre propios y de otras personas, y las aprobaciones propias van en su grupo', () => {
  const w = buildWorkSteps([fila([paso({}), paso({ key: 'aisia', step: 'documentar', mine: false, who: 'Ana' }), paso({ key: 'plan', href: '/aprobaciones' })])], [], 'yo')
  assert.deepEqual(w.mine.map((p) => [p.systemName, p.step]), [['Chat', 'Evaluar riesgos']])
  assert.deepEqual(w.others.map((p) => p.who), ['Ana'])
})

test('un paso que ya tiene su tarea no se repite', () => {
  const filas = [fila([paso({ key: 'acciones', step: 'tratar' })])]
  const accion = (x: Partial<TaskRow>) => tarea({ source_type: 'treatment_action', ...x })
  const propios = (...t: TaskRow[]) => buildWorkSteps(filas, t, 'yo').mine.length
  assert.equal(propios(accion({})), 0)
  assert.equal(propios(accion({ status: 'done' })), 1)
  assert.equal(propios(accion({ system_id: 's2' })), 1)
  assert.equal(propios(accion({}), accion({ id: 't2', assignee_id: null })), 1, 'queda una sin asignar')
  assert.equal(propios(accion({ assignee_id: 'otra' })), 1)
})

test('lo pedido a otras personas: abierto, creado por mí y asignado a otra', () => {
  const t = [tarea({ id: 'a', created_by: 'yo', assignee_id: 'otra' }), tarea({ id: 'b', created_by: 'yo' }), tarea({ id: 'c', created_by: 'yo', assignee_id: null }), tarea({ id: 'd', created_by: 'yo', assignee_id: 'otra', status: 'done' })]
  assert.deepEqual(requestedToOthers(t, 'yo').map((x) => x.id), ['a'])
})

test('lista, tablero y calendario son la misma pestaña y conservan el filtro', () => {
  const ctx = { holder: { role: 'viewer' }, showDiscoveries: false }
  for (const ruta of ['/tareas', '/kanban', '/tareas/calendario']) {
    const tabs = visibleTabs(ruta, null, ctx)
    assert.deepEqual(tabs.filter((t) => isTabActive(t, ruta, null)).map((t) => t.label), ['Tareas'], ruta)
  }
  assert.deepEqual(resolveLocation('/kanban').trail.map((c) => c.label), ['Mi trabajo', 'Tareas', 'Tablero'])
  assert.equal(scopeOf('otra cosa'), 'mias')
  assert.equal(withScope('/kanban', 'equipo'), '/kanban?ver=equipo')
})
