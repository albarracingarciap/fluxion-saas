import { calculateFmeaZone } from '@/lib/fmea/domain'
import type { AnnexPlanFact } from '@/lib/soa/annex-comparison'
import type { TreatmentOption, TreatmentPlanActionView } from '@/lib/fmea/treatment-plan'

export type EditableTreatmentAction = TreatmentPlanActionView & {
  control_template_id: string | null
}

const BULK_TERMINAL_STATUSES = new Set(['completed', 'accepted', 'cancelled'])

export function isActionSelectableForBulk(action: EditableTreatmentAction): boolean {
  return !BULK_TERMINAL_STATUSES.has(action.status)
}

const OPTION_LABELS: Record<TreatmentOption, string> = {
  mitigar: 'Mitigar',
  aceptar: 'Aceptar',
  transferir: 'Transferir',
  evitar: 'Evitar',
  diferir: 'Diferir',
}

export function getSeverityMeta(value: number) {
  if (value >= 9) {
    return {
      label: 'Zona I',
      pill: 'bg-red-dim border-reb text-re',
      circle: 'border-reb bg-[#fff1ef] text-re',
    }
  }
  if (value >= 8) {
    return {
      label: 'Zona II',
      pill: 'bg-ordim border-orb text-or',
      circle: 'border-orb bg-[#fff8ec] text-or',
    }
  }
  return {
    label: 'Zona III / IV',
    pill: 'bg-cyan-dim border-cyan-border text-brand-cyan',
    circle: 'border-cyan-border bg-[#edf8fe] text-brand-cyan',
  }
}

export function getOptionLabel(option: TreatmentOption | null) {
  return option ? OPTION_LABELS[option] : 'Pendiente'
}

export function getProjectedSeverity(action: EditableTreatmentAction) {
  if (action.option === 'mitigar' && typeof action.s_residual_target === 'number') {
    return action.s_residual_target
  }
  return action.s_actual_at_creation
}

export function getProjectedZone(
  actions: EditableTreatmentAction[],
  aiActLevel: string | null | undefined
) {
  return calculateFmeaZone(
    actions.map((action) => ({
      id: action.id,
      dimension_id: action.dimension_id,
      s_default_frozen: action.s_default_frozen,
      o_value: null,
      d_real_value: null,
      s_actual: getProjectedSeverity(action),
      status: 'evaluated' as const,
    })),
    aiActLevel
  )
}

export function buildInitialActions(actions: TreatmentPlanActionView[]): EditableTreatmentAction[] {
  return actions.map((action) => ({
    ...action,
    control_template_id: action.control_template_id,
  }))
}

export function getComparableActionSignature(action: EditableTreatmentAction) {
  return JSON.stringify({
    id: action.id,
    option: action.option,
    control_template_id: action.control_template_id,
    custom_control_title: action.custom_control_title ?? null,
    custom_control_description: action.custom_control_description ?? null,
    custom_control_annex_codes: action.custom_control_annex_codes ?? [],
    control_id: action.control_id,
    s_residual_target: action.s_residual_target,
    justification: action.justification ?? '',
    owner_id: action.owner_id,
    due_date: action.due_date,
    review_due_date: action.review_due_date,
  })
}

/** Controles del anexo A a los que corresponde el control elegido en la acción (C-16). */
export function getActionAnnexCodes(action: EditableTreatmentAction): string[] {
  if (action.control_template_id) {
    const ref = action.control_refs.find((r) => r.control_template_id === action.control_template_id)
    return ref ? ref.annex_codes : action.linked_control_annex_codes
  }
  if (action.custom_control_title !== null) return action.custom_control_annex_codes
  return action.control_id ? action.linked_control_annex_codes : []
}

/** Acciones del plan como las lee la comparación con el anexo A. */
export function getAnnexFacts(actions: EditableTreatmentAction[]): AnnexPlanFact[] {
  return actions.map((a) => ({
    annexCodes: a.option === 'mitigar' ? getActionAnnexCodes(a) : [],
    label: a.control_refs.find((r) => r.control_template_id === a.control_template_id)?.control_code
      ?? (a.custom_control_title?.trim() || 'Control del catálogo'),
    option: a.option,
    status: a.status,
    evidenceStatus: a.evidence_status,
  }))
}

export function getDaysFromToday(dateValue: string | null) {
  if (!dateValue) return null
  const today = new Date()
  const target = new Date(`${dateValue}T00:00:00`)
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
}
