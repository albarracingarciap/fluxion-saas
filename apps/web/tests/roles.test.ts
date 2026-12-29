// Comprobación de roles múltiples (lib/auth/roles.ts, B23a).
import { test } from 'node:test'
import assert from 'node:assert/strict'

import { findIncompatibleRoles, hasAnyRole, hasRole, rolesOf } from '../lib/auth/roles'

test('sin lista de roles se usa el principal', () => {
  assert.deepEqual(rolesOf({ role: 'viewer' }), ['viewer'])
  assert.deepEqual(rolesOf({ role: 'viewer', roles: [] }), ['viewer'])
  assert.deepEqual(rolesOf(null), [])
})

test('hasRole y hasAnyRole miran todos los roles', () => {
  const admin = { role: 'org_admin', roles: ['org_admin', 'sgai_manager'] }
  assert.equal(hasRole(admin, 'sgai_manager'), true)
  assert.equal(hasRole(admin, 'dpo'), false)
  assert.equal(hasAnyRole(admin, ['caio', 'sgai_manager']), true)
  assert.equal(hasAnyRole(admin, new Set(['caio'])), false)
})

test('DPO y Responsable del SGAI son incompatibles', () => {
  assert.deepEqual(findIncompatibleRoles(['dpo', 'sgai_manager']), ['dpo', 'sgai_manager'])
  assert.equal(findIncompatibleRoles(['org_admin', 'dpo']), null)
})

test('etiquetas de rol según el glosario', async () => {
  const { getRoleLabel, ROLE_LABELS } = await import('../lib/auth/role-labels')
  assert.equal(getRoleLabel('sgai_manager'), 'Responsable del SGAI')
  assert.equal(getRoleLabel('system_owner'), 'Responsable del sistema')
  assert.equal(getRoleLabel(null), 'Lector')
  assert.equal(Object.keys(ROLE_LABELS).length, 10)
})

test('inician la evaluación de riesgos los roles que admite la base de datos', async () => {
  const { canStartFmeaEvaluation } = await import('../lib/auth/roles-flujo')
  for (const role of ['org_admin', 'sgai_manager', 'caio', 'dpo', 'risk_analyst', 'compliance_analyst', 'system_owner']) {
    assert.equal(canStartFmeaEvaluation(role), true, role)
  }
  for (const role of ['executive', 'auditor', 'viewer']) assert.equal(canStartFmeaEvaluation(role), false, role)
  assert.equal(canStartFmeaEvaluation({ role: 'auditor', roles: ['auditor', 'risk_analyst'] }), true)
})
