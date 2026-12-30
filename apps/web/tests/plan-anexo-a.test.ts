// Comparación del plan de tratamiento con el anexo A (lib/soa/annex-comparison.ts, C-16).
import { test } from 'node:test'
import assert from 'node:assert/strict'

import { annexComparison, annexSnapshot, normalizeAnnexCodes, type AnnexPlanFact } from '../lib/soa/annex-comparison'
import { getActionAnnexCodes, getAnnexFacts, type EditableTreatmentAction } from '../lib/fmea/treatment-plan-utils'

const contexto = {
  applicable: [
    { code: 'A.10.3', linked: true }, { code: 'A.6.2.4', linked: true },
    { code: 'A.6.2.8', linked: false }, { code: 'A.2.3', linked: true },
  ],
  catalogCodes: ['A.10.3', 'A.6.2.4', 'A.6.2.8', 'A.8.3'],
}
const hecho = (annexCodes: string[], x: Partial<AnnexPlanFact> = {}): AnnexPlanFact => ({
  annexCodes, label: 'CTL-001', option: 'mitigar', status: 'pending', evidenceStatus: null, ...x,
})
const situacion = (facts: AnnexPlanFact[], code: string) => annexComparison(contexto, facts).rows.find((r) => r.code === code)!.situation

test('cada control aplicable queda en un grupo, en el orden de la norma', () => {
  const c = annexComparison(contexto, [
    hecho(['A.6.2.4'], { status: 'completed', evidenceStatus: 'valid' }),
    hecho(['A.6.2.8'], { label: 'CTL-002' }),
  ])
  assert.deepEqual(c.rows.map((r) => [r.code, r.situation]), [
    ['A.2.3', 'declaration'], ['A.6.2.4', 'implemented'], ['A.6.2.8', 'planned'], ['A.10.3', 'uncovered'],
  ])
  assert.deepEqual(c.counts, { uncovered: 1, planned: 1, implemented: 1, declaration: 1 })
})

test('completada sin evidencia válida sigue prevista; basta una acción completada para darlo por implantado', () => {
  const sinValidar = hecho(['A.6.2.4'], { status: 'completed', evidenceStatus: 'draft' })
  assert.equal(situacion([sinValidar], 'A.6.2.4'), 'planned')
  assert.equal(situacion([sinValidar, hecho(['A.6.2.4'], { status: 'completed', evidenceStatus: 'valid' })], 'A.6.2.4'), 'implemented')
})

test('solo cuentan las mitigaciones no canceladas', () => {
  assert.equal(situacion([hecho(['A.6.2.4'], { option: 'aceptar' })], 'A.6.2.4'), 'uncovered')
  assert.equal(situacion([hecho(['A.6.2.4'], { status: 'cancelled' })], 'A.6.2.4'), 'uncovered')
})

test('un control propio cubre también lo que el catálogo no tiene', () => {
  assert.equal(situacion([hecho(['A.2.3'], { label: 'Alineación con la política' })], 'A.2.3'), 'planned')
})

test('avisa de lo que el plan cubre y la Declaración no marca como aplicable', () => {
  const c = annexComparison(contexto, [hecho(['A.8.3', 'A.6.2.4'])])
  assert.deepEqual(c.notApplicable.map((n) => n.code), ['A.8.3'])
  assert.deepEqual(annexSnapshot(c).not_applicable, ['A.8.3'])
})

test('los códigos se depuran: válidos, sin repetir y en el orden de la norma', () => {
  assert.deepEqual(normalizeAnnexCodes(['A.10.2', 'A.2.2', 'X', 'A.2.2']), ['A.2.2', 'A.10.2'])
  assert.deepEqual(normalizeAnnexCodes(null), [])
})

test('los controles de la acción salen del control elegido en pantalla', () => {
  const accion = (x: Partial<EditableTreatmentAction>) => ({
    option: 'mitigar', status: 'pending', control_id: null, control_template_id: null, custom_control_title: null,
    custom_control_annex_codes: [], linked_control_annex_codes: ['A.8.4'], evidence_status: null,
    control_refs: [{ control_template_id: 't1', control_code: 'CTL-006', annex_codes: ['A.6.2.8'] }], ...x,
  }) as unknown as EditableTreatmentAction
  assert.deepEqual(getActionAnnexCodes(accion({ control_template_id: 't1' })), ['A.6.2.8'])
  assert.deepEqual(getActionAnnexCodes(accion({ custom_control_title: 'Propio', custom_control_annex_codes: ['A.2.3'] })), ['A.2.3'])
  assert.deepEqual(getActionAnnexCodes(accion({ control_id: 'c1' })), ['A.8.4'])
  assert.deepEqual(getActionAnnexCodes(accion({})), [])
  assert.equal(getAnnexFacts([accion({ control_template_id: 't1' })])[0].label, 'CTL-006')
  assert.deepEqual(getAnnexFacts([accion({ control_template_id: 't1', option: 'aceptar' })])[0].annexCodes, [])
})
