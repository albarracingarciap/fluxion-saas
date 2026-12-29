/**
 * Roles del circuito de evaluación de riesgos (decisión DP-01, 2026-10-19).
 *
 * Fuente: «Mapa de aprobaciones por objeto» en
 * docs/producto/plan-resolucion-gaps.md (Parte I, §5). Regla general: quien
 * prepara no aprueba, y el DPO es consultivo (emite dictamen, no edita ni
 * aprueba planes de tratamiento).
 *
 * Las comprobaciones miran todos los roles del miembro (`profiles.roles`,
 * B23a). El bloque B11 llevará las aprobaciones a Flujos de aprobación con
 * políticas por defecto.
 */
import type { OrgRole } from '@/lib/types/auth'
import { hasAnyRole, type RoleHolder } from './roles'

/** Preparan la evaluación de riesgos y el plan de tratamiento: Analista de riesgos y Responsable del sistema. */
export const PLAN_PREPARER_ROLES: readonly OrgRole[] = ['risk_analyst', 'system_owner']

/**
 * Resuelven la segunda revisión del FMEA. No figura en el mapa de DP-01; por
 * coherencia con la segunda línea de defensa se asigna al Responsable del
 * SGAI, siempre distinto del evaluador (confirmado el 2026-10-20).
 */
export const FMEA_SECOND_REVIEW_ROLES: readonly OrgRole[] = ['sgai_manager']

/**
 * Inician y rellenan la evaluación de riesgos. Son los roles que admite la base
 * de datos (`fmea_evaluations_insert`); restringirlos a quien prepara según
 * DP-01 sigue pendiente de implementar.
 */
export const FMEA_START_ROLES: readonly OrgRole[] = [
  'org_admin', 'sgai_manager', 'caio', 'dpo', 'risk_analyst', 'compliance_analyst', 'system_owner',
]

/** Acepta el miembro (con su lista de roles) o un rol suelto. */
type QuienOrol = RoleHolder | string

function comoHolder(quien: QuienOrol): RoleHolder {
  return typeof quien === 'string' ? { role: quien } : quien
}

export function canPrepareTreatmentPlan(quien: QuienOrol): boolean {
  return hasAnyRole(comoHolder(quien), PLAN_PREPARER_ROLES)
}

export function canStartFmeaEvaluation(quien: QuienOrol): boolean {
  return hasAnyRole(comoHolder(quien), FMEA_START_ROLES)
}

export function canResolveFmeaSecondReview(quien: QuienOrol): boolean {
  return hasAnyRole(comoHolder(quien), FMEA_SECOND_REVIEW_ROLES)
}

