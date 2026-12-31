// Sistema de gestión ISO/IEC 42001 (lib/iso/management-system.ts, B20a).
import { test } from 'node:test'
import assert from 'node:assert/strict'

import { byChapter, SGAI_CLAUSES, SGAI_CLAUSE_INFO, sgaiClauseSummary, sgaiTotalChanged, sgaiDataProposal, type SgaiFacts } from '../lib/iso/management-system'

const AHORA = '2026-10-28T10:00:00Z'
const base: SgaiFacts = { inScopeSystems: 3, riskEvaluationApproved: 3, aisiaApproved: 2, activeMembers: 5, literacyMembers: 5, lastManagementReviewAt: null, policyControlImplemented: false, policy: null, context: null, sgaiManagers: [], scopeDocument: null, systemDocument: null, soaApproved: false, planApproved: 0, planApplied: 0, aisiaCurrent: 0 }

test('§8.2 y §6.1.4 con todos los sistemas del alcance aprobados', () => {
  assert.match(sgaiDataProposal('ISO42001-8.2', base, AHORA)!.reason, /3 sistemas del alcance/)
  assert.equal(sgaiDataProposal('ISO42001-6.1.4', base, AHORA), null)
  assert.equal(sgaiDataProposal('ISO42001-8.2', { ...base, inScopeSystems: 0, riskEvaluationApproved: 0 }, AHORA), null)
})

test('§7.2 con todos los miembros activos alfabetizados', () => {
  assert.notEqual(sgaiDataProposal('ISO42001-7.2', base, AHORA), null)
  assert.equal(sgaiDataProposal('ISO42001-7.2', { ...base, literacyMembers: 4 }, AHORA), null)
})

test('§9.3 con una revisión por la dirección en los últimos 12 meses', () => {
  assert.equal(sgaiDataProposal('ISO42001-9.3', base, AHORA), null)
  assert.notEqual(sgaiDataProposal('ISO42001-9.3', { ...base, lastManagementReviewAt: '2026-01-15T10:00:00Z' }, AHORA), null)
  assert.equal(sgaiDataProposal('ISO42001-9.3', { ...base, lastManagementReviewAt: '2025-09-01T10:00:00Z' }, AHORA), null)
})

test('§5.2 con el control A.2.2 implantado y §5.3 con un Responsable del SGAI', () => {
  assert.equal(sgaiDataProposal('ISO42001-5.2', base, AHORA), null)
  assert.equal(sgaiDataProposal('ISO42001-5.3', base, AHORA), null)
  assert.match(sgaiDataProposal('ISO42001-5.2', { ...base, policyControlImplemented: true }, AHORA)!.reason, /A\.2\.2/)
  assert.match(sgaiDataProposal('ISO42001-5.3', { ...base, sgaiManagers: ['Persona A'] }, AHORA)!.reason, /Persona A/)
})

test('§5.2 con la Política de IA vigente: cita versión y fecha, y recuerda la comunicación (C-05)', () => {
  const policy = { version: 2, approvedAt: '2026-10-01T10:00:00Z', reviewDue: '2027-10-01', evidenceId: 'e1' }
  const p = sgaiDataProposal('ISO42001-5.2', { ...base, policy }, AHORA)!
  assert.match(p.reason, /versión 2, aprobada el 1\/10\/2026/)
  assert.match(p.reason, /comunicación/)
  assert.equal(sgaiDataProposal('ISO42001-5.2', { ...base, policy: { ...policy, reviewDue: '2026-10-27' } }, AHORA), null)
})

test('se siguen las 27 cláusulas de los capítulos 4 a 10, en orden y con enlaces internos', () => {
  assert.equal(new Set(SGAI_CLAUSES).size, 27)
  assert.deepEqual(byChapter(SGAI_CLAUSES.map((code) => ({ code }))).map((c) => [c.number, c.items.length]),
    [['4', 4], ['5', 3], ['6', 6], ['7', 5], ['8', 4], ['9', 3], ['10', 2]])
  const partes = (c: string) => c.replace('ISO42001-', '').split('.').map(Number)
  const orden = [...SGAI_CLAUSES].sort((a, b) => {
    const [x, y] = [partes(a), partes(b)]
    return x[0]! - y[0]! || x[1]! - y[1]! || (x[2] ?? 0) - (y[2] ?? 0)
  })
  assert.deepEqual([...SGAI_CLAUSES], orden)
  for (const c of SGAI_CLAUSES) {
    assert.equal(SGAI_CLAUSE_INFO[c].clause, `§${c.replace('ISO42001-', '')}`)
    for (const e of SGAI_CLAUSE_INFO[c].links ?? []) assert.ok(e.href.startsWith('/'), e.href)
  }
})

test('§4.3, §6.1.2, §6.1.3, §8.3 y §8.4 se proponen con datos de todo el alcance', () => {
  const propone = (c: string, x: Partial<SgaiFacts> = {}) => sgaiDataProposal(`ISO42001-${c}`, { ...base, ...x }, AHORA) !== null
  assert.equal(propone('4.3'), false)
  const scopeDocument = { version: 2, approvedAt: '2026-06-01T10:00:00Z', reviewDue: '2027-06-01', sameSystems: true }
  assert.equal(propone('4.3', { scopeDocument }), true)
  assert.equal(propone('4.3', { scopeDocument, inScopeSystems: 0 }), false)
  assert.equal(propone('4.3', { scopeDocument: { ...scopeDocument, sameSystems: false } }), false)
  assert.equal(propone('4.3', { scopeDocument: { ...scopeDocument, reviewDue: '2026-10-27' } }), false)
  assert.equal(propone('4.3', { scopeDocument: { ...scopeDocument, reviewDue: '2026-10-28' } }), true)
  assert.equal(propone('6.1.2'), true)
  assert.equal(propone('6.1.3', { planApproved: 3 }), false)
  assert.equal(propone('6.1.3', { planApproved: 3, soaApproved: true }), true)
  assert.equal(propone('6.1.3', { planApproved: 2, soaApproved: true }), false)
  assert.equal(propone('8.3', { planApproved: 3, planApplied: 2 }), false)
  assert.equal(propone('8.3', { planApproved: 3, planApplied: 3 }), true)
  assert.equal(propone('8.4', { aisiaApproved: 3, aisiaCurrent: 2 }), false)
  assert.equal(propone('8.4', { aisiaCurrent: 3 }), true)
})

test('el cambio de total se explica mientras solo haya resueltas de las 12 anteriores', () => {
  assert.equal(sgaiTotalChanged([]), false)
  assert.equal(sgaiTotalChanged([{ code: 'ISO42001-9.2', status: 'resolved' }, { code: 'ISO42001-4.1', status: 'in_progress' }]), true)
  assert.equal(sgaiTotalChanged([{ code: 'ISO42001-9.2', status: 'resolved' }, { code: 'ISO42001-4.1', status: 'resolved' }]), false)
})

test('las demás cláusulas no tienen propuesta por datos', () => {
  assert.equal(sgaiDataProposal('ISO42001-9.2', base, AHORA), null)
})

test('las cláusulas sin fila cuentan como pendientes', () => {
  // La fila se crea al guardar la cláusula, no al abrir la vista.
  assert.deepEqual(sgaiClauseSummary([]), { resolved: 0, total: SGAI_CLAUSES.length })
  assert.deepEqual(
    sgaiClauseSummary([
      { obligation_code: 'ISO42001-9.3', status: 'resolved' },
      { obligation_code: 'ISO42001-9.2', status: 'in_progress' },
      { obligation_code: 'OTRA', status: 'resolved' },
    ]),
    { resolved: 1, total: SGAI_CLAUSES.length },
  )
})
