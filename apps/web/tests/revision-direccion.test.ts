// Revisión por la dirección (lib/iso/management-review.ts, B20c).
import { test } from 'node:test'
import assert from 'node:assert/strict'

import {
  MANAGEMENT_COMMITMENT_POINTS, MANAGEMENT_REVIEW_INPUTS, commitmentPoints, followsIso42001, managementReviewAgenda, managementReviewDue,
  refreshManagementReviewAgenda, type ManagementReviewData,
} from '../lib/iso/management-review'

const AHORA = '2026-10-28T10:00:00Z'
const datos: ManagementReviewData = {
  previousReviewAt: '2025-11-15T10:00:00Z',
  previousActions: { total: 4, done: 3, open: 1, overdue: 1 },
  systems: { active: 6, highRisk: 2, newSincePrevious: 3, retired: 1 },
  authorityRequests: 1,
  context: null,
  incidents: { total: 5, serious: 1, open: 2 },
  openReevaluations: 2,
  overdueTreatmentActions: 3,
  expiredEvidences: 4,
  sgai: { resolved: 6, total: 10 },
  soa: { lifecycle: 'approved', implemented: 20, applicable: 30 },
  internalAuditStatus: 'in_progress',
  sgaiManagers: 1,
  commitment: { resources: 'pending', policy: 'resolved', awareness: null },
  literacy: { members: 8, withLiteracy: 7 },
}

const TOTAL = MANAGEMENT_REVIEW_INPUTS.length + MANAGEMENT_COMMITMENT_POINTS.length

test('orden del día con las entradas de §9.3.2 y los resultados de §9.3.3', () => {
  const a = managementReviewAgenda(datos)
  assert.equal(a.length, TOTAL)
  assert.match(a[0]!.title, /§9\.3\.2 a/)
  assert.match(a[a.length - 1]!.title, /§9\.3\.3/)
  assert.match(a[0]!.data_summary!, /completados 3, abiertos 1 \(1 vencidos\)/)
  assert.match(a[3]!.data_summary!, /5 \(1 graves\)/)
  assert.match(a[4]!.data_summary!, /6 de 10/)
  assert.match(a[5]!.data_summary!, /En curso/)
  assert.equal(a[a.length - 1]!.data_summary, null)
})

test('primera revisión: sin acciones anteriores', () => {
  const a = managementReviewAgenda({ ...datos, previousReviewAt: null })
  assert.match(a[0]!.data_summary!, /Primera revisión/)
  assert.match(a[1]!.data_summary!, /sin revisión anterior/)
})

test('actualizar los datos no toca lo redactado y añade los puntos si faltan', () => {
  const a = managementReviewAgenda(datos).map((p) => ({ ...p, notes: 'Comentado' }))
  const b = refreshManagementReviewAgenda(a, { ...datos, incidents: { total: 9, serious: 2, open: 0 } })
  assert.equal(b[3]!.notes, 'Comentado')
  assert.match(b[3]!.data_summary!, /9 \(2 graves\)/)
  const libre = [{ id: 'p1', title: 'Otro', notes: '', approval_request_id: null }]
  const c = refreshManagementReviewAgenda(libre, datos)
  assert.equal(c.length, TOTAL + 1)
  assert.equal(c[c.length - 1]!.title, 'Otro')
})

test('compromiso de la dirección: antes de los resultados y sin rotularse como §9.3.2 (C-08)', () => {
  const a = managementReviewAgenda(datos)
  assert.deepEqual(a.slice(-3).map((p) => p.input_key), ['recursos', 'comunicacion', 'resultados'])
  assert.match(a.at(-3)!.data_summary!, /1 persona\. .*§7\.1\): Pendiente/)
  assert.match(a.at(-2)!.data_summary!, /§5\.2\): Resuelta\. .*§7\.3\): sin registrar/)
  assert.ok(MANAGEMENT_COMMITMENT_POINTS.every((p) => !p.title.includes('9.3.2')))
  assert.equal(new Set(a.map((p) => p.id)).size, a.length)
})

test('una sesión ya convocada recibe los dos puntos sin duplicarlos (C-08)', () => {
  const antigua = managementReviewAgenda(datos).filter((p) => !['recursos', 'comunicacion'].includes(p.input_key!)).map((p) => ({ ...p, notes: 'Hecho' }))
  const b = refreshManagementReviewAgenda(antigua, datos)
  assert.equal(b.length, TOTAL)
  assert.deepEqual(b.slice(-3).map((p) => [p.input_key, p.notes]), [['recursos', ''], ['comunicacion', ''], ['resultados', 'Hecho']])
  assert.equal(refreshManagementReviewAgenda(b, datos).length, TOTAL)
  const sinResultados = refreshManagementReviewAgenda(antigua.filter((p) => p.input_key !== 'resultados'), datos)
  assert.equal(sinResultados.at(-1)!.input_key, 'comunicacion')
})

test('un punto cuenta como tratado solo con notas o con un acuerdo (C-08)', () => {
  const acuerdo = (agenda_item_id: string, text: string) => ({ id: 'a1', text, agenda_item_id, owner_profile_id: null, due_date: null, task_id: null })
  const claves = (r: ReturnType<typeof commitmentPoints>) => r.treated.map((p) => p.clause)
  const a = managementReviewAgenda(datos)
  assert.deepEqual(claves(commitmentPoints(a, [])), [])
  assert.deepEqual(claves(commitmentPoints(a.map((p) => ({ ...p, notes: p.input_key === 'recursos' ? 'Se amplía el equipo' : ' ' })), [])), ['ISO42001-7.1'])
  assert.deepEqual(claves(commitmentPoints(a, [acuerdo('rd-comunicacion', 'Comunicado de la dirección')])), ['ISO42001-5.1'])
  assert.deepEqual(claves(commitmentPoints(a, [acuerdo('rd-comunicacion', ' '), acuerdo('rd1', 'Otro')])), [])
  assert.equal(commitmentPoints([], []).untreated.length, 2)
})

test('la tarea se crea 30 días antes de cumplirse los 12 meses', () => {
  assert.deepEqual(managementReviewDue(null, AHORA), { due: true, dueDate: '2026-11-27' })
  assert.deepEqual(managementReviewDue('2025-11-15T10:00:00Z', AHORA), { due: true, dueDate: '2026-11-15' })
  assert.equal(managementReviewDue('2026-01-10T10:00:00Z', AHORA).due, false)
})

test('quién sigue ISO/IEC 42001', () => {
  assert.equal(followsIso42001(['AI Act', 'ISO 42001'], false), true)
  assert.equal(followsIso42001(['AI Act'], false), false)
  assert.equal(followsIso42001(null, true), true)
})
