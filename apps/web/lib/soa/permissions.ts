/**
 * Quién puede cambiar la Declaración de Aplicabilidad y cuándo (C-01).
 *
 * Las acciones escriben con service role, así que la RLS no las frena: estas
 * reglas la repiten en código. Los roles son los de las políticas
 * `soa_metadata_update` y `soa_controls_update`.
 *
 * Módulo puro: se usa en servidor, en cliente y en los tests.
 */

import { hasAnyRole, type RoleHolder } from '@/lib/auth/roles'

/** Editan la cabecera y los controles, y envían la Declaración a revisión. */
export const SOA_EDIT_ROLES = ['org_admin', 'sgai_manager', 'caio', 'dpo', 'compliance_analyst'] as const

/** Inician una nueva revisión (vuelta a borrador). */
export const SOA_REOPEN_ROLES = ['org_admin', 'sgai_manager', 'caio'] as const

export const SOA_NO_PERMISSION = 'No tienes permisos para modificar la Declaración de Aplicabilidad.'
export const SOA_NOT_DRAFT = 'La Declaración no está en borrador: inicia una nueva revisión para modificarla.'

export function canEditSoA(holder: RoleHolder): boolean {
  return hasAnyRole(holder, SOA_EDIT_ROLES)
}

/**
 * Motivo por el que no se puede modificar, o null si se puede. Sin metadatos la
 * Declaración aún no se ha enviado nunca: equivale a borrador.
 */
export function soaEditBlock(holder: RoleHolder, lifecycleStatus: string | null | undefined): string | null {
  if (!canEditSoA(holder)) return SOA_NO_PERMISSION
  if ((lifecycleStatus ?? 'draft') !== 'draft') return SOA_NOT_DRAFT
  return null
}
