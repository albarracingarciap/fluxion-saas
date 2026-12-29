// Recuento y cumplimiento de las obligaciones (lib/obligations/summary.ts).
import { test } from 'node:test'
import assert from 'node:assert/strict'

import { averageCompliance, obligationStatuses, summarizeObligations } from '../lib/obligations/summary'

test('sin filas guardadas, las obligaciones del motor están por aceptar', () => {
  assert.deepEqual(obligationStatuses([], ['Art. 9 — Riesgos', 'Art. 11 — Documentación']), ['suggested', 'suggested'])
  assert.deepEqual(obligationStatuses([{ status: 'resolved' }], ['Art. 9', 'Art. 11']), ['resolved'])
  assert.deepEqual(obligationStatuses([], null), [])
})

test('las sugeridas se cuentan aparte de las pendientes', () => {
  const r = summarizeObligations(['suggested', 'suggested', 'pending', 'blocked', 'in_progress', 'resolved', 'excluded'])
  assert.deepEqual(r, { suggested: 2, pending: 2, inProgress: 1, resolved: 1, excluded: 1, compliance: 17 })
})

test('el cumplimiento solo cuenta las resueltas y no penaliza las excluidas', () => {
  assert.equal(summarizeObligations(['in_progress', 'pending']).compliance, 0)
  assert.equal(summarizeObligations(['resolved', 'excluded']).compliance, 100)
})

test('sin obligaciones exigibles no hay porcentaje, y no baja la media', () => {
  assert.equal(summarizeObligations([]).compliance, null)
  assert.equal(summarizeObligations(['excluded']).compliance, null)
  assert.equal(averageCompliance([100, null, 50]), 75)
  assert.equal(averageCompliance([null]), null)
})
