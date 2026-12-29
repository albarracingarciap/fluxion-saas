/**
 * Preferencias personales en `profiles.preferences` (rediseño, fase 1).
 *
 * Había dos pantallas que las guardaban con formatos distintos: Perfil, en la
 * raíz, y Ajustes, en `account` y `notifications`. Guardar Perfil reescribía el
 * objeto entero y borraba lo de Ajustes. Ahora solo existe Perfil: lee lo que
 * quede del formato antiguo y, al guardar, lo deja recogido en el suyo.
 *
 * Módulo puro.
 */
import { storedNotificationPrefs, type NotificationPrefs } from '@/lib/notifications/preferences'

export type PersonalPrefs = {
  timezone: string
  date_format: string
  week_starts_on: number
  theme: 'light' | 'dark' | 'system'
  table_density: 'comfortable' | 'compact'
  notification_prefs: NotificationPrefs
}

/** Claves de Ajustes ya recogidas en las de Perfil. */
const LEGACY_KEYS = ['account', 'notifications']

const asObject = (v: unknown): Record<string, unknown> =>
  v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {}

const text = (v: unknown): string | null => (typeof v === 'string' && v ? v : null)

/**
 * Si existe `account`, es posterior al último guardado de Perfil, que lo
 * borraba: manda sobre la raíz. La densidad y el tema salen siempre de la raíz,
 * que es lo que la aplicación aplica.
 */
export function readPersonalPrefs(preferences: unknown): PersonalPrefs {
  const p = asObject(preferences)
  const account = asObject(p.account)
  const week = account.start_of_week

  return {
    timezone: text(account.timezone) ?? text(p.timezone) ?? 'Europe/Madrid',
    date_format: text(account.date_format)?.toUpperCase() ?? text(p.date_format) ?? 'DD/MM/YYYY',
    week_starts_on: week === 'sunday' ? 0 : week === 'monday' ? 1 : typeof p.week_starts_on === 'number' ? p.week_starts_on : 1,
    theme: p.theme === 'dark' || p.theme === 'system' ? p.theme : 'light',
    table_density: p.table_density === 'compact' ? 'compact' : 'comfortable',
    notification_prefs: storedNotificationPrefs(p),
  }
}

/** Aplica los cambios sin perder las claves que la pantalla no conoce. */
export function mergePersonalPrefs(current: unknown, patch: Record<string, unknown>): Record<string, unknown> {
  const base = { ...asObject(current) }
  for (const key of LEGACY_KEYS) delete base[key]
  return { ...base, ...patch }
}
