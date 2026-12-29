// Plan de despliegue de alto riesgo (lib/evaluation-status/deployment.ts, B18b).
import { test } from 'node:test'
import assert from 'node:assert/strict'

import {
  deploymentPlan,
  newSystemDeploymentPlan,
  productionConfirmationNeeded,
  productionHistory,
  prohibitedStatusError,
  type DeploymentPlanFacts,
} from '../lib/evaluation-status/deployment'

const completo: DeploymentPlanFacts = {
  systemId: 's1',
  level: 'high',
  valueChainRoles: ['deployer'],
  providerInstructions: true,
  providerDeclaration: true,
  oversightDocumented: true,
  fria: { approved: true, notified: true },
  inputData: 'resolved',
  workersInformed: 'resolved',
  affectedInformed: 'resolved',
}
const con = (cambios: Partial<DeploymentPlanFacts>) => ({ ...completo, ...cambios })

test('solo aplica a alto riesgo con la organización como responsable del despliegue', () => {
  assert.equal(deploymentPlan(con({ level: 'limited' })), null)
  assert.equal(deploymentPlan(con({ valueChainRoles: ['provider'] })), null)
  assert.ok(deploymentPlan(con({ valueChainRoles: ['provider', 'deployer'] })))
})

test('completo con la documentación del proveedor, la supervisión, la FRIA y las obligaciones del Art. 26', () => {
  const plan = deploymentPlan(completo)!
  assert.equal(plan.complete, true)
  assert.equal(plan.items.length, 7)
  assert.equal(productionConfirmationNeeded(plan, null), null)
  assert.equal(productionHistory(plan, null), null)
})

test('el marcado CE es la declaración UE del proveedor; la FRIA cuenta notificada', () => {
  const sinDeclaracion = deploymentPlan(con({ providerDeclaration: false }))!
  assert.deepEqual(sinDeclaracion.missing.map((i) => i.key), ['declaracion'])
  assert.match(sinDeclaracion.missing[0].label, /marcado CE/)
  assert.deepEqual(deploymentPlan(con({ fria: { approved: true, notified: false } }))!.missing.map((i) => i.key), ['fria'])
})

test('la FRIA y las obligaciones que no aplican no entran en el plan', () => {
  const plan = deploymentPlan(con({ fria: null, workersInformed: null, affectedInformed: null }))!
  assert.deepEqual(plan.items.map((i) => i.key), ['instrucciones', 'declaracion', 'supervision', 'datos_entrada'])
  const abierta = deploymentPlan(con({ workersInformed: 'open' }))!
  assert.deepEqual(abierta.missing.map((i) => i.key), ['trabajadores'])
})

test('pasar a Producción con el plan incompleto pide confirmación y motivo, sin bloquear (C-30)', () => {
  const plan = deploymentPlan(con({ oversightDocumented: false, providerInstructions: false }))
  const sinMotivo = productionConfirmationNeeded(plan, undefined)!
  assert.equal(sinMotivo.error, null)
  assert.equal(sinMotivo.missing.length, 2)
  assert.match(sinMotivo.missing[0], /Instrucciones de uso/)
  assert.match(productionConfirmationNeeded(plan, ' corto   ')!.error!, /10 caracteres/)
  assert.equal(productionConfirmationNeeded(plan, 'Lo exige el contrato'), null)
  assert.equal(productionConfirmationNeeded(null, undefined), null)
  const constancia = productionHistory(plan, ' Lo exige el contrato ')!
  assert.match(constancia.summary, /«Lo exige el contrato»\. Faltaba: Instrucciones/)
  assert.deepEqual(constancia.payload, { missing: ['instrucciones', 'supervision'], reason: 'Lo exige el contrato' })
})

test('plan de despliegue de un alta directa en Producción', () => {
  const fila = {
    value_chain_roles: ['deployer'],
    aiact_result: { level: 'high', highRiskRoute: { annex: 'III', points: ['5b'] } },
  }
  const plan = newSystemDeploymentPlan(fila, ['AI-ACT-ART26-4', 'AI-ACT-ART26-7'])!
  assert.deepEqual(plan.missing.map((i) => i.key), ['instrucciones', 'declaracion', 'supervision', 'fria', 'registro_proveedor', 'datos_entrada', 'trabajadores'])
  assert.equal(newSystemDeploymentPlan({ ...fila, value_chain_roles: [] }, []), null)
  assert.equal(newSystemDeploymentPlan({ ...fila, aiact_result: { level: 'limited' } }, []), null)
})

test('una práctica prohibida no se pone en Producción ni en Piloto', () => {
  assert.match(prohibitedStatusError('produccion', ['prohibited'])!, /Art\. 5/)
  assert.match(prohibitedStatusError('piloto', [null, 'prohibited'])!, /no se puede poner/)
  assert.equal(prohibitedStatusError('desarrollo', ['prohibited']), null)
  assert.equal(prohibitedStatusError('retirado', ['prohibited']), null)
  assert.equal(prohibitedStatusError('produccion', ['high']), null)
})

test('registro del proveedor en la base de datos de la UE cuando se exige (B27)', () => {
  const sin = deploymentPlan(con({ providerRegistration: { registered: false, publicBody: false } }))!
  assert.equal(sin.missing.some((i) => i.key === 'registro_proveedor'), true)
  const publico = deploymentPlan(con({ providerRegistration: { registered: false, publicBody: true } }))!
  assert.match(publico.items.find((i) => i.key === 'registro_proveedor')!.label, /no se puede usar \(Art\. 49 y 26\.8\)/)
  const registrado = deploymentPlan(con({ providerRegistration: { registered: true, publicBody: false } }))!
  assert.equal(registrado.missing.some((i) => i.key === 'registro_proveedor'), false)
  assert.equal(deploymentPlan(con({ providerRegistration: null }))!.items.some((i) => i.key === 'registro_proveedor'), false)
})
