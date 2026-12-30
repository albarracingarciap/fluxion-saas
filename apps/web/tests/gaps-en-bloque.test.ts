// Acciones en bloque de Gaps (lib/gaps/bulk.ts).
import { test } from 'node:test'
import assert from 'node:assert/strict'

import { assignmentPatch, splitByTask } from '../lib/gaps/bulk'

test('asignar solo el responsable no toca la fecha, y al revés', () => {
  assert.deepEqual(assignmentPatch('caducidad', { ownerId: 'u1' }), { owner_user_id: 'u1' })
  assert.deepEqual(assignmentPatch('caducidad', { dueDate: '2027-01-31' }), { expires_at: '2027-01-31' })
  assert.deepEqual(assignmentPatch('control', { ownerId: 'u1' }), { owner_id: 'u1' })
  assert.deepEqual(assignmentPatch('normativo', {}), {})
})

test('vaciar un campo a propósito sí se guarda', () => {
  assert.deepEqual(assignmentPatch('normativo', { ownerId: null, dueDate: null }), { owner_user_id: null, due_date: null })
})

test('un gap que no figura en el mapa de tareas no tiene tarea: se crea', () => {
  const r = splitByTask([{ id: 'a' }, { id: 'b' }, { id: 'c' }], { a: { taskId: 't1' }, c: null })
  assert.deepEqual(r.withTask.map((g) => g.id), ['a'])
  assert.deepEqual(r.toCreate.map((g) => g.id), ['b', 'c'])
})
