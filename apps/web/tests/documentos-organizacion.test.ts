// Documentos de la organización (C-04): versión vigente, revisión y quién aprueba.
import { test } from 'node:test'
import assert from 'node:assert/strict'

import { orgVersions, reviewDueOn, stepsWithoutApprover, type ApprovalMember } from '../lib/documents/org-documents'

const v = (version: number, status: string) => ({ id: `d${version}`, version, status, approved_at: status === 'approved' ? '2026-01-31T10:00:00Z' : null })

test('la versión aprobada sigue vigente mientras se prepara la siguiente', () => {
  const r = orgVersions([v(3, 'draft'), v(2, 'approved'), v(1, 'superseded')])
  assert.equal(r.current?.version, 2)
  assert.equal(r.working?.version, 3)
})

test('sin aprobar no hay vigente; en revisión sigue en preparación; una sustituida no cuenta', () => {
  assert.deepEqual([orgVersions([v(1, 'in_review')]).current, orgVersions([v(1, 'in_review')]).working?.version], [null, 1])
  assert.deepEqual(orgVersions([v(1, 'superseded')]), { current: null, working: null })
  assert.deepEqual(orgVersions([]), { current: null, working: null })
})

test('la próxima revisión se cuenta desde la aprobación y no salta de mes', () => {
  assert.equal(reviewDueOn('2026-03-15T10:00:00Z', 12), '2027-03-15')
  assert.equal(reviewDueOn('2026-01-31T10:00:00Z', 1), '2026-02-28')
  assert.equal(reviewDueOn('2028-02-29T10:00:00Z', 12), '2029-02-28')
})

const directivo = { approver_type: 'role', approver_ref: 'executive', kind: 'approval', quorum: 1 }
const comite = { approver_type: 'committee', approver_ref: 'cm1', kind: 'consultation', quorum: 2 }
const m = (id: string, roles: string[], committees: string[] = []): ApprovalMember => ({ id, roles, committees })
const faltan = (steps: Array<typeof directivo>, members: ApprovalMember[], preparers = ['a'], authorCanApprove = false) =>
  stepsWithoutApprover({ steps, members, preparers, authorCanApprove }).map((s) => s.approver_ref)

test('sin nadie con el rol, o si solo lo tiene quien redacta, el paso no se puede resolver', () => {
  assert.deepEqual(faltan([directivo], [m('a', ['org_admin'])]), ['executive'])
  assert.deepEqual(faltan([directivo], [m('a', ['executive'])]), ['executive'])
  assert.deepEqual(faltan([directivo], [m('a', ['executive'])], ['a'], true), [])
  assert.deepEqual(faltan([directivo], [m('a', ['org_admin']), m('b', ['executive'])]), [])
})

test('el Auditor no decide', () => {
  assert.deepEqual(faltan([directivo], [m('b', ['executive', 'auditor'])]), ['executive'])
})

test('un comité necesita quórum sin contar a quien redacta', () => {
  const dos = [m('a', ['caio'], ['cm1']), m('b', ['viewer'], ['cm1'])]
  assert.deepEqual(faltan([comite], dos), ['cm1'])
  assert.deepEqual(faltan([comite], [...dos, m('c', ['viewer'], ['cm1'])]), [])
})
