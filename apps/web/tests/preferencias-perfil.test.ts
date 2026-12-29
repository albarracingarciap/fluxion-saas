// Preferencias personales: un solo Perfil (lib/profile/preferences.ts).
import { test } from 'node:test'
import assert from 'node:assert/strict'

import { storedNotificationPrefs } from '../lib/notifications/preferences'
import { mergePersonalPrefs, readPersonalPrefs } from '../lib/profile/preferences'

test('guardar conserva lo que Perfil no conoce y retira el formato de Ajustes', () => {
  const r = mergePersonalPrefs(
    { theme: 'dark', otra: 1, account: { timezone: 'UTC' }, notifications: { matrix: {} } },
    { theme: 'light' },
  )
  assert.deepEqual(r, { theme: 'light', otra: 1 })
  assert.deepEqual(mergePersonalPrefs(null, { theme: 'light' }), { theme: 'light' })
})

test('lo guardado en Ajustes se ve en Perfil', () => {
  const r = readPersonalPrefs({
    timezone: 'Europe/Madrid', table_density: 'compact',
    account: { timezone: 'America/Lima', date_format: 'yyyy-mm-dd', start_of_week: 'sunday', density: 'comfortable' },
  })
  assert.equal(r.timezone, 'America/Lima')
  assert.equal(r.date_format, 'YYYY-MM-DD')
  assert.equal(r.week_starts_on, 0)
  assert.equal(r.table_density, 'compact')
  assert.equal(readPersonalPrefs(undefined).week_starts_on, 1)
})

test('desactivar un correo en Perfil se respeta', () => {
  const r = storedNotificationPrefs({ notification_prefs: { task_assigned: { email: false } } })
  assert.equal(r.task_assigned?.email, false)
  assert.equal(r.task_assigned?.in_app, true)
  assert.equal(r.plan_decision?.email, true)
})

test('lo desactivado en el antiguo Ajustes sigue desactivado; lo demás no cambia', () => {
  const r = storedNotificationPrefs({
    notification_prefs: { plan_decision: { email: false } },
    notifications: { matrix: { assignments: { email: false, inapp: true }, evaluations: { email: true, inapp: true } } },
  })
  assert.equal(r.task_assigned?.email, false)
  assert.equal(r.task_assigned?.in_app, true)
  assert.equal(r.plan_decision?.email, false)
  assert.equal(r.review_due?.email, true)
})
