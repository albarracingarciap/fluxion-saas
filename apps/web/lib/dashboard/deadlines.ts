/**
 * «Lo que vence» de Inicio (rediseño, fase 4): lo vencido y lo que vence en los
 * próximos 30 días, lo más urgente primero. Módulo puro.
 */

export const DEADLINE_WINDOW_DAYS = 30

export type DeadlineKind = 'incidente' | 'requerimiento' | 'plan' | 'mitigacion' | 'revision_riesgo' | 'reevaluacion' | 'evidencia'

export type DeadlineInput = {
  kind: DeadlineKind
  /** Fecha o fecha y hora ISO. */
  date: string
  href: string
  /** Sistema o referencia: agrupa lo que es igual y vence el mismo día. */
  subject: string
  /** Texto propio cuando va solo: el título de la evidencia, la referencia… */
  title?: string
}

export type Deadline = { key: string; label: string; subject: string; date: string; href: string; overdue: boolean; count: number }

const ETIQUETA: Record<DeadlineKind, readonly [string, string]> = {
  incidente: ['Notificación de incidente grave', 'notificaciones de incidentes graves'],
  requerimiento: ['Requerimiento de una autoridad', 'requerimientos de autoridades'],
  plan: ['Plazo del plan de tratamiento', 'planes de tratamiento'],
  mitigacion: ['Mitigación del plan', 'mitigaciones del plan'],
  revision_riesgo: ['Revisión de un riesgo aceptado o diferido', 'revisiones de riesgos aceptados o diferidos'],
  reevaluacion: ['Revisión de la evaluación de riesgos', 'revisiones de la evaluación de riesgos'],
  evidencia: ['Evidencia que caduca', 'evidencias que caducan'],
}

/** Último día incluido en la ventana, como fecha ISO. */
export function deadlineLimit(now: Date): string {
  return new Date(now.getTime() + DEADLINE_WINDOW_DAYS * 86400000).toISOString().slice(0, 10)
}

export function buildDeadlines(inputs: readonly DeadlineInput[], now: Date): Deadline[] {
  const hoy = now.toISOString().slice(0, 10)
  const limite = deadlineLimit(now)
  const grupos = new Map<string, DeadlineInput[]>()
  for (const i of inputs) {
    const dia = i.date.slice(0, 10)
    if (!dia || dia > limite) continue
    const key = `${i.kind}|${i.subject}|${dia}`
    grupos.set(key, [...(grupos.get(key) ?? []), i])
  }
  return Array.from(grupos.entries())
    .map(([key, items]) => {
      const { kind, date, href, subject, title } = items[0]
      const [uno, varios] = ETIQUETA[kind]
      // Con hora (el plazo de un incidente) vence en su momento; sin hora, al acabar el día.
      const overdue = date.length > 10 ? Date.parse(date) < now.getTime() : date < hoy
      return {
        key, subject, href, overdue, count: items.length, date: date.slice(0, 10),
        label: items.length > 1 ? `${items.length} ${varios}` : title ? `${uno}: ${title}` : uno,
      }
    })
    .sort((a, b) => Number(b.overdue) - Number(a.overdue) || a.date.localeCompare(b.date) || a.label.localeCompare(b.label, 'es'))
}

/** «12 ene», y con año si no es el actual. */
export function formatDeadline(date: string, now: Date): string {
  const d = new Date(`${date}T00:00:00Z`)
  return d.toLocaleDateString('es-ES', {
    day: 'numeric', month: 'short', timeZone: 'UTC',
    ...(d.getUTCFullYear() === now.getUTCFullYear() ? {} : { year: 'numeric' }),
  })
}
