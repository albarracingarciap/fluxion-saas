// Quién puede modificar la Declaración de Aplicabilidad (lib/soa/permissions.ts, C-01).
import { test } from 'node:test'
import assert from 'node:assert/strict'

import { SOA_EDIT_ROLES, SOA_NO_PERMISSION, SOA_NOT_DRAFT, canEditSoA, soaEditBlock } from '../lib/soa/permissions'

test('en borrador la modifican solo los roles de la RLS', () => {
  for (const role of SOA_EDIT_ROLES) assert.equal(soaEditBlock({ role }, 'draft'), null, role)
  for (const role of ['viewer', 'auditor', 'executive', 'risk_analyst', 'system_owner']) {
    assert.equal(soaEditBlock({ role }, 'draft'), SOA_NO_PERMISSION, role)
  }
  assert.equal(soaEditBlock(null, 'draft'), SOA_NO_PERMISSION)
})

test('en revisión o aprobada no la modifica nadie, tampoco el Administrador', () => {
  assert.equal(soaEditBlock({ role: 'org_admin' }, 'under_review'), SOA_NOT_DRAFT)
  assert.equal(soaEditBlock({ role: 'org_admin' }, 'approved'), SOA_NOT_DRAFT)
})

test('sin metadatos equivale a borrador', () => {
  assert.equal(soaEditBlock({ role: 'caio' }, null), null)
  assert.equal(soaEditBlock({ role: 'caio' }, undefined), null)
})

test('cuentan los roles secundarios', () => {
  assert.equal(canEditSoA({ role: 'viewer', roles: ['viewer', 'compliance_analyst'] }), true)
})
