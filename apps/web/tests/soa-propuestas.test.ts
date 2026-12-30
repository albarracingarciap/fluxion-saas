// Propuestas de estado de la Declaración de Aplicabilidad (lib/soa/proposals.ts, B17e2).
import { test } from 'node:test'
import assert from 'node:assert/strict'

import { isPolicyCurrent, policyControlProposal, soaControlProposal, templatesBySoaCode, type PlanControlFact } from '../lib/soa/proposals'

const correspondencia = templatesBySoaCode([
  { template_id: 'tpl-014', soa_control_code: 'A.6.2.7' },
  { template_id: 'tpl-006', soa_control_code: 'A.6.2.8' },
  { template_id: 'tpl-035', soa_control_code: 'A.6.2.8' },
])

const accion = (systemId: string, templateId: string | null, cambios: Partial<PlanControlFact> = {}): PlanControlFact => ({
  systemId,
  templateId,
  templateCode: templateId ? templateId.replace('tpl-', 'CTL-') : null,
  option: 'mitigar',
  status: 'completed',
  evidenceStatus: 'valid',
  ...cambios,
})

const control = (code: string, linkedSystemIds: string[], cambios = {}) => ({
  code, isApplicable: true, status: 'in_progress', linkedSystemIds, ...cambios,
})

test('propone «Implantado» si todos los sistemas vinculados tienen el control implantado con evidencia válida', () => {
  const p = soaControlProposal(
    control('A.6.2.8', ['s1', 's2']),
    correspondencia,
    [accion('s1', 'tpl-006'), accion('s2', 'tpl-035'), accion('s2', 'tpl-006')],
    { s1: 'Scoring', s2: 'Chatbot' },
  )
  assert.equal(p?.status, 'implemented')
  assert.match(p!.reason, /Scoring \(CTL-006\); Chatbot \(CTL-006, CTL-035\)/)
})

test('sin propuesta si falta un sistema vinculado', () => {
  assert.equal(soaControlProposal(control('A.6.2.7', ['s1', 's2']), correspondencia, [accion('s1', 'tpl-014')]), null)
})

test('solo cuentan las mitigaciones completadas con evidencia válida y de una plantilla correspondiente', () => {
  const c = control('A.6.2.7', ['s1'])
  assert.equal(soaControlProposal(c, correspondencia, [accion('s1', 'tpl-014', { status: 'evidence_pending' })]), null)
  assert.equal(soaControlProposal(c, correspondencia, [accion('s1', 'tpl-014', { evidenceStatus: 'expired' })]), null)
  assert.equal(soaControlProposal(c, correspondencia, [accion('s1', 'tpl-014', { evidenceStatus: null })]), null)
  assert.equal(soaControlProposal(c, correspondencia, [accion('s1', 'tpl-014', { option: 'aceptar' })]), null)
  assert.equal(soaControlProposal(c, correspondencia, [accion('s1', null)]), null)
  assert.equal(soaControlProposal(c, correspondencia, [accion('s1', 'tpl-006')]), null)
  assert.ok(soaControlProposal(c, correspondencia, [accion('s1', 'tpl-014')]))
})

test('sin propuesta si el control no aplica, ya está implantado o externalizado, no tiene sistemas o no tiene correspondencia', () => {
  const hechos = [accion('s1', 'tpl-014')]
  assert.equal(soaControlProposal(control('A.6.2.7', ['s1'], { isApplicable: false }), correspondencia, hechos), null)
  assert.equal(soaControlProposal(control('A.6.2.7', ['s1'], { status: 'implemented' }), correspondencia, hechos), null)
  assert.equal(soaControlProposal(control('A.6.2.7', ['s1'], { status: 'externalized' }), correspondencia, hechos), null)
  assert.equal(soaControlProposal(control('A.6.2.7', []), correspondencia, hechos), null)
  assert.equal(soaControlProposal(control('A.2.3', ['s1']), correspondencia, hechos), null)
})

test('un control propio con equivalente en el Anexo A propone con las mismas reglas (C-16)', () => {
  const propio = (s: string, cambios = {}) => accion(s, null, { customTitle: 'Revisión externa', customCodes: ['A.10.2'], ...cambios })
  const c = control('A.10.2', ['s1', 's2'])
  assert.match(soaControlProposal(c, correspondencia, [propio('s1'), propio('s2')], { s1: 'Scoring', s2: 'Chatbot' })!.reason, /Scoring \(Revisión externa\); Chatbot/)
  assert.equal(soaControlProposal(c, correspondencia, [propio('s1')]), null)
  assert.equal(soaControlProposal(c, correspondencia, [propio('s1'), propio('s2', { evidenceStatus: 'draft' })]), null)
  assert.equal(soaControlProposal(control('A.10.3', ['s1']), correspondencia, [propio('s1')]), null)
})

// Controles A.2.2 a A.2.4 desde la Política de IA aprobada (C-05).
const politica = { version: 1, approvedAt: '2026-03-10T10:00:00Z', reviewDue: '2027-03-10' as string | null, evidenceId: 'e1' }
const deOrg = (code: string, cambios = {}) => ({ code, isApplicable: true, status: 'in_progress', ...cambios })
const HOY = '2026-12-30'

test('la política aprobada propone A.2.2 y A.2.3 sin sistemas vinculados, con su PDF como evidencia', () => {
  for (const code of ['A.2.2', 'A.2.3']) {
    const p = policyControlProposal(deOrg(code), politica, HOY)!
    assert.equal(p.status, 'implemented')
    assert.equal(p.evidenceId, 'e1')
    assert.match(p.reason, /versión 1, aprobada el 10\/3\/2026/)
  }
  assert.equal(policyControlProposal(deOrg('A.3.2'), politica, HOY), null)
})

test('A.2.4 solo se propone desde la segunda versión aprobada', () => {
  assert.equal(policyControlProposal(deOrg('A.2.4'), politica, HOY), null)
  assert.match(policyControlProposal(deOrg('A.2.4'), { ...politica, version: 2 }, HOY)!.reason, /versión 2/)
})

test('sin política vigente, o con el control cerrado o no aplicable, no se propone', () => {
  assert.equal(policyControlProposal(deOrg('A.2.2'), null, HOY), null)
  assert.equal(policyControlProposal(deOrg('A.2.2'), { ...politica, reviewDue: '2026-12-29' }, HOY), null)
  assert.equal(policyControlProposal(deOrg('A.2.2', { status: 'implemented' }), politica, HOY), null)
  assert.equal(policyControlProposal(deOrg('A.2.2', { status: 'externalized' }), politica, HOY), null)
  assert.equal(policyControlProposal(deOrg('A.2.2', { isApplicable: false }), politica, HOY), null)
})

test('la política sigue vigente el mismo día de su revisión y sin plazo de revisión', () => {
  assert.equal(isPolicyCurrent({ ...politica, reviewDue: HOY }, HOY), true)
  assert.equal(isPolicyCurrent({ ...politica, reviewDue: null }, HOY), true)
})
