// ─── Catálogo central de notificaciones ─────────────────────────────────────
// Define qué eventos pueden notificar y por qué canales. Se usa tanto desde
// la UI de preferencias del usuario como desde los crons / server actions
// que generen notificaciones (paso a paso, conforme se enchufe el email).

export type NotificationChannel = 'email' | 'in_app'

export type NotificationEventKey =
  | 'action_assigned'
  | 'action_overdue'
  | 'plan_pending_approval'
  | 'plan_decision'
  | 'review_due'
  | 'evidence_expiring'
  | 'task_assigned'
  | 'weekly_summary'

export type NotificationCategory = 'assignments' | 'approvals' | 'deadlines' | 'summaries'

export type NotificationEventDef = {
  key: NotificationEventKey
  category: NotificationCategory
  label: string
  description: string
  channels: NotificationChannel[]   // canales soportados por este evento
  defaultEnabled: Partial<Record<NotificationChannel, boolean>>
}

export const NOTIFICATION_EVENTS: NotificationEventDef[] = [
  {
    key: 'action_assigned',
    category: 'assignments',
    label: 'Acción asignada a mí',
    description: 'Cuando alguien te asigna como responsable de una acción de un plan.',
    channels: ['email', 'in_app'],
    defaultEnabled: { email: true, in_app: true },
  },
  {
    key: 'task_assigned',
    category: 'assignments',
    label: 'Tarea asignada a mí',
    description: 'Cuando se te asigna una nueva tarea en el módulo de Tareas.',
    channels: ['email', 'in_app'],
    defaultEnabled: { email: true, in_app: true },
  },
  {
    key: 'plan_pending_approval',
    category: 'approvals',
    label: 'Aprobación pendiente de mi decisión',
    description: 'Cuando te toca decidir una solicitud en Aprobaciones (planes, evaluaciones, expedientes, Declaración o evidencias).',
    channels: ['email', 'in_app'],
    defaultEnabled: { email: true, in_app: true },
  },
  {
    key: 'plan_decision',
    category: 'approvals',
    label: 'Decisión sobre mis solicitudes',
    description: 'Cuando una solicitud de aprobación que abriste se aprueba, se rechaza, se cancela o caduca.',
    channels: ['email', 'in_app'],
    defaultEnabled: { email: true, in_app: true },
  },
  {
    key: 'action_overdue',
    category: 'deadlines',
    label: 'Acción vencida',
    description: 'Cuando una acción a tu cargo supera su fecha objetivo sin completarse.',
    channels: ['email', 'in_app'],
    defaultEnabled: { email: true, in_app: true },
  },
  {
    key: 'review_due',
    category: 'deadlines',
    label: 'Revisión periódica próxima',
    description: 'Cuando una aceptación o diferimiento requiere re-evaluación.',
    channels: ['email', 'in_app'],
    defaultEnabled: { email: true, in_app: true },
  },
  {
    key: 'evidence_expiring',
    category: 'deadlines',
    label: 'Evidencia por caducar',
    description: 'Cuando una evidencia se aproxima a su fecha de caducidad.',
    channels: ['email', 'in_app'],
    defaultEnabled: { email: true, in_app: true },
  },
  {
    key: 'weekly_summary',
    category: 'summaries',
    label: 'Resumen semanal',
    description: 'Resumen cada lunes con tus pendientes, vencimientos y revisiones próximas.',
    channels: ['email'],
    defaultEnabled: { email: true },
  },
]

export const CATEGORY_LABELS: Record<NotificationCategory, string> = {
  assignments: 'Asignaciones',
  approvals:   'Aprobaciones',
  deadlines:   'Vencimientos',
  summaries:   'Resúmenes',
}

export type NotificationPrefs = Partial<
  Record<NotificationEventKey, Partial<Record<NotificationChannel, boolean>>>
>

export function getDefaultNotificationPrefs(): NotificationPrefs {
  const prefs: NotificationPrefs = {}
  for (const event of NOTIFICATION_EVENTS) {
    prefs[event.key] = { ...event.defaultEnabled }
  }
  return prefs
}

/**
 * Resuelve las preferencias de un perfil con fallback a defaults.
 * Apta para uso en crons y server actions que decidan si emitir notificación.
 */
export function resolveNotificationPrefs(
  rawPrefs: NotificationPrefs | Record<string, unknown> | null | undefined
): NotificationPrefs {
  const defaults = getDefaultNotificationPrefs()
  const stored = (rawPrefs as NotificationPrefs) ?? {}

  const result: NotificationPrefs = {}
  for (const event of NOTIFICATION_EVENTS) {
    result[event.key] = {
      ...defaults[event.key],
      ...stored[event.key],
    }
  }
  return result
}

/**
 * Comprueba si un canal está habilitado para un evento dado.
 */
export function isNotificationEnabled(
  prefs: NotificationPrefs,
  event: NotificationEventKey,
  channel: NotificationChannel
): boolean {
  return prefs[event]?.[channel] ?? false
}

/** Categorías que ofrecía Ajustes › Notificaciones y los eventos que cubrían. */
const LEGACY_MATRIX_EVENTS: Record<string, NotificationEventKey[]> = {
  assignments: ['action_assigned', 'task_assigned'],
  due_dates:   ['action_overdue', 'review_due', 'evidence_expiring'],
  evaluations: ['plan_pending_approval', 'plan_decision'],
}

/**
 * Preferencias de aviso guardadas en `profiles.preferences`, con los valores
 * por defecto de lo que falte. Las de Perfil están en `notification_prefs`; las
 * del antiguo Ajustes, en `notifications.matrix`. Lo que se desactivó en
 * cualquiera de las dos sigue desactivado.
 */
export function storedNotificationPrefs(preferences: unknown): NotificationPrefs {
  const p = (preferences && typeof preferences === 'object' ? preferences : {}) as {
    notification_prefs?: NotificationPrefs
    notifications?: { matrix?: Record<string, { email?: boolean; inapp?: boolean } | undefined> }
  }
  const prefs = resolveNotificationPrefs(p.notification_prefs)
  const matrix = p.notifications?.matrix ?? {}
  for (const [category, events] of Object.entries(LEGACY_MATRIX_EVENTS)) {
    for (const event of events) {
      if (matrix[category]?.email === false) prefs[event] = { ...prefs[event], email: false }
      if (matrix[category]?.inapp === false) prefs[event] = { ...prefs[event], in_app: false }
    }
  }
  return prefs
}
