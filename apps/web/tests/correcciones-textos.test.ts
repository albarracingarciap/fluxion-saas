// Correcciones de la ficha y de la conservación (C-26, C-28 y C-48).
import { test } from 'node:test'
import assert from 'node:assert/strict'

import { externalDependency } from '../lib/ai-systems/external-dependency'
import { evidenceRetentionWarning, highRiskProviderSystems } from '../lib/organization/retention'
import { annexTitle } from '../lib/soa/annex-comparison'

test('nombres del anexo A según la norma (C-26)', () => {
  assert.match(annexTitle('A.2.3'), /^Alineamiento/)
  assert.equal(annexTitle('A.3.3'), 'Notificación de inquietudes')
  assert.match(annexTitle('A.6.2.5'), /^Despliegue/)
  assert.match(annexTitle('A.6.2.8'), /^Grabación de los registros de eventos/)
  assert.equal(annexTitle('A.8.3'), 'Notificación externa')
})

test('la falta de nombre del proveedor no convierte el sistema en interno (C-28)', () => {
  assert.equal(externalDependency('proveedor', 'Acme').name, 'Acme')
  for (const origen of ['proveedor', 'saas', 'mixto']) {
    assert.deepEqual(externalDependency(origen, ' '), { name: 'Proveedor sin indicar', label: 'Falta', incomplete: true })
  }
  assert.deepEqual(externalDependency('interno', null), { name: 'Sin proveedor externo', label: 'Interno', incomplete: false })
  assert.deepEqual(externalDependency('oss', null), { name: 'Sin proveedor externo', label: 'Open Source', incomplete: false })
  assert.equal(externalDependency(null, null).name, 'Origen sin indicar')
})

test('aviso de conservación solo a proveedores de alto riesgo con menos de diez años (C-48)', () => {
  const s = (roles: string[], level: string) => ({ value_chain_roles: roles, aiact_risk_level: level, aiact_result: null })
  assert.equal(highRiskProviderSystems([s(['provider'], 'high'), s(['deployer'], 'high'), s(['provider'], 'limited'), s(['deployer', 'provider'], 'high')]), 2)
  assert.equal(highRiskProviderSystems([{ value_chain_roles: ['provider'], aiact_risk_level: 'limited', aiact_result: { level: 'high' } }]), 1)
  assert.match(evidenceRetentionWarning(84, 1)!, /un sistema de alto riesgo/)
  assert.match(evidenceRetentionWarning(84, 3)!, /3 sistemas/)
  assert.equal(evidenceRetentionWarning(120, 1), null)
  assert.equal(evidenceRetentionWarning(12, 0), null)
})
