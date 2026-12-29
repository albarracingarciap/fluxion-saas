// Revisiones pendientes como filtro de Planes (lib/treatment-plans/reviews.ts).
import { test } from 'node:test'
import assert from 'node:assert/strict'

import { reviewsForPlans } from '../lib/treatment-plans/reviews'

const revisiones = [
  { id: 'r1', plan_id: 'a' },
  { id: 'r2', plan_id: 'b' },
  { id: 'r3', plan_id: 'reemplazado' },
]
const planes = [{ id: 'a' }, { id: 'b' }]
const ids = (r: Array<{ id: string }>) => r.map((x) => x.id)

test('sin más filtros se ven todas, también las de planes reemplazados', () => {
  assert.deepEqual(ids(reviewsForPlans(revisiones, planes, planes, false)), ['r1', 'r2', 'r3'])
})

test('los filtros de la lista de planes se aplican a sus revisiones', () => {
  assert.deepEqual(ids(reviewsForPlans(revisiones, planes, [{ id: 'b' }], true)), ['r2'])
})

test('sin planes cargados no se pierde ninguna revisión', () => {
  assert.deepEqual(ids(reviewsForPlans(revisiones, [], [], false)), ['r1', 'r2', 'r3'])
})
