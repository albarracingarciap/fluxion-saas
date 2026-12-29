/**
 * Quién concilia o descarta una reclasificación pendiente (C-31, decisión D-9).
 *
 * El servicio de agentes repite la comprobación
 * (`services/agents/fluxion_agents/reconciliation.py`): si cambian los roles,
 * hay que cambiar los dos.
 *
 * Módulo puro: se usa en servidor, en cliente y en los tests.
 */

import { hasAnyRole, type RoleHolder } from '@/lib/auth/roles'

export const RECONCILE_ROLES = ['org_admin', 'sgai_manager', 'compliance_analyst'] as const

export const RECONCILE_NO_PERMISSION =
  'Solo el Administrador, el Responsable del SGAI o el Analista de cumplimiento pueden resolver una reclasificación.'

export function canReconcile(holder: RoleHolder): boolean {
  return hasAnyRole(holder, RECONCILE_ROLES)
}
