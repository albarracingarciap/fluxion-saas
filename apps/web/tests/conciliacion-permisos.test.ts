// Quién concilia una reclasificación (lib/ai-act/reconciliation.ts, C-31 y D-9).
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import assert from 'node:assert/strict'

import { RECONCILE_ROLES, canReconcile } from '../lib/ai-act/reconciliation'

test('concilian Administrador, Responsable del SGAI y Analista de cumplimiento', () => {
  for (const role of ['org_admin', 'sgai_manager', 'compliance_analyst']) assert.equal(canReconcile({ role }), true, role)
  for (const role of ['caio', 'dpo', 'system_owner', 'risk_analyst', 'executive', 'auditor', 'viewer']) {
    assert.equal(canReconcile({ role }), false, role)
  }
  assert.equal(canReconcile(null), false)
})

test('cuentan los roles secundarios', () => {
  assert.equal(canReconcile({ role: 'viewer', roles: ['viewer', 'sgai_manager'] }), true)
})

test('el servicio de agentes usa los mismos roles', () => {
  const py = readFileSync(new URL('../../../services/agents/fluxion_agents/reconciliation.py', import.meta.url), 'utf8')
  const lista = /RECONCILE_ROLES = frozenset\(\{([^}]*)\}\)/.exec(py)?.[1] ?? ''
  assert.deepEqual(Array.from(lista.matchAll(/"([a-z_]+)"/g), (m) => m[1]).sort(), [...RECONCILE_ROLES].sort())
})
