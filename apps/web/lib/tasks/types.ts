export type TaskStatus = 'todo' | 'in_progress' | 'blocked' | 'in_review' | 'done' | 'cancelled'
export type TaskPriority = 'low' | 'medium' | 'high' | 'critical'
export type TaskSourceType =
  | 'manual' | 'treatment_action' | 'gap' | 'evaluation'
  | 'fmea_item' | 'gap_group' | 'signal' | 'incident' | 'authority_request' | 'reevaluation' | 'annual_report' | 'cease_use' | 'committee_session' | 'management_review' | 'operation_check'

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  todo:        'Pendiente',
  in_progress: 'En progreso',
  blocked:     'Bloqueada',
  in_review:   'En revisión',
  done:        'Completada',
  cancelled:   'Cancelada',
}

export const TASK_PRIORITY_LABELS: Record<TaskPriority, string> = {
  low:      'Baja',
  medium:   'Media',
  high:     'Alta',
  critical: 'Crítica',
}

export const TASK_SOURCE_LABELS: Record<TaskSourceType, string> = {
  manual:           'Manual',
  treatment_action: 'Plan de tratamiento',
  gap:              'Análisis de gaps',
  evaluation:       'Evaluación de riesgos',
  fmea_item:        'Modo FMEA',
  gap_group:        'Grupo de gaps',
  signal:           'Señal de supervisión',
  incident:         'Incidente de IA',
  authority_request: 'Requerimiento de la autoridad',
  reevaluation:     'Reevaluación del sistema',
  annual_report:    'Informe anual (Art. 26.10)',
  cease_use:        'Cese del uso (Art. 5)',
  committee_session: 'Acuerdo de comité',
  management_review: 'Revisión por la dirección',
  operation_check:  'Verificación del funcionamiento',
}

/** Orden de presentación. Usar esta lista en filtros y métricas en vez de
 *  literales sueltos: así un origen nuevo aparece en todas partes a la vez. */
export const TASK_SOURCE_ORDER: TaskSourceType[] = [
  'manual', 'treatment_action', 'gap', 'gap_group',
  'evaluation', 'fmea_item', 'signal', 'incident', 'authority_request', 'reevaluation', 'annual_report', 'cease_use', 'committee_session', 'management_review', 'operation_check',
]

/**
 * La restricción CHECK de fluxion.tasks puede admitir orígenes que este build
 * todavía no conozca. Devolver el valor crudo es feo, pero es infinitamente
 * mejor que un `undefined` que tumba la pantalla de Tareas entera.
 */
export function taskSourceLabel(source: string): string {
  return TASK_SOURCE_LABELS[source as TaskSourceType] ?? source
}

export const TASK_STATUS_ORDER: TaskStatus[] = [
  'todo',
  'in_progress',
  'blocked',
  'in_review',
  'done',
  'cancelled',
]

// Columnas Kanban (excluye 'cancelled' del tablero principal)
export const KANBAN_COLUMNS: { status: TaskStatus; label: string; color: string }[] = [
  { status: 'todo',        label: 'Pendiente',    color: '#7d97b8' },
  { status: 'in_progress', label: 'En progreso',  color: '#00adef' },
  { status: 'blocked',     label: 'Bloqueada',    color: '#df3e2f' },
  { status: 'in_review',   label: 'En revisión',  color: '#db8a13' },
  { status: 'done',        label: 'Completada',   color: '#2a9d55' },
]

/** Paso del que sale la tarea (`lib/tasks/origin.ts`). */
export type TaskOrigin = {
  step: string
  href: string | null
  /** Cuándo se completa sola; null si la completa la persona. */
  autoClose: string | null
}

export type TaskRow = {
  id: string
  organization_id: string
  system_id: string | null
  title: string
  description: string | null
  status: TaskStatus
  priority: TaskPriority
  source_type: TaskSourceType
  source_id: string | null
  assignee_id: string | null
  created_by: string | null
  due_date: string | null
  completed_at: string | null
  tags: string[]
  created_at: string
  updated_at: string
  position?: number | null
  // Joins opcionales
  system_name?: string | null
  assignee_name?: string | null
  assignee_email?: string | null
  /** Solo en Mi trabajo; null en las tareas manuales. */
  origin?: TaskOrigin | null
}

export type CreateTaskInput = {
  organizationId?: string
  systemId?: string | null
  title: string
  description?: string | null
  priority?: TaskPriority
  sourceType?: TaskSourceType
  sourceId?: string | null
  assigneeId?: string | null
  dueDate?: string | null
  tags?: string[]
}

export type UpdateTaskInput = {
  title?: string
  description?: string | null
  status?: TaskStatus
  priority?: TaskPriority
  assigneeId?: string | null
  dueDate?: string | null
  tags?: string[]
}

export type TaskFilters = {
  systemId?:    string
  status?:      TaskStatus
  priority?:    TaskPriority
  sourceType?:  TaskSourceType
  assigneeId?:  string
  overdueOnly?: boolean
  search?:      string
  tags?:        string[]
  dueDateFrom?: string   // ISO date string, inclusive
  dueDateTo?:   string   // ISO date string, inclusive
}

// ─── Recurrencias ─────────────────────────────────────────────────────────────

export type RecurrenceFrequency = 'daily' | 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'annually'

export const RECURRENCE_FREQUENCY_LABELS: Record<RecurrenceFrequency, string> = {
  daily:     'Diaria',
  weekly:    'Semanal',
  biweekly:  'Quincenal',
  monthly:   'Mensual',
  quarterly: 'Trimestral',
  annually:  'Anual',
}

export const DAY_OF_WEEK_LABELS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']

export const MONTH_LABELS = [
  'Enero','Febrero','Marzo','Abril','Mayo','Junio',
  'Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre',
]
