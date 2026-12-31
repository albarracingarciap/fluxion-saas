/**
 * lib/audit.ts
 * Helper centralizado para registrar eventos en fluxion.audit_log.
 * Usar desde server actions con service_role (bypass RLS garantizado).
 *
 * Las inserciones nunca lanzan excepciones: los fallos de auditoría
 * se loguean en consola pero no interrumpen la operación principal.
 */

import { createAdminFluxionClient } from '@/lib/supabase/fluxion'

export type AuditAction =
  // Miembros
  | 'member.invited'
  | 'member.created'
  | 'member.bulk_invited'
  | 'member.role_changed'
  | 'member.deactivated'
  | 'member.reactivated'
  | 'member.removed'
  // Invitaciones
  | 'invitation.cancelled'
  | 'invitation.resent'
  // Organización
  | 'org.settings_updated'
  | 'org.committee_created'
  | 'org.committee_updated'
  | 'org.committee_member_added'
  | 'org.committee_member_removed'
  | 'org.module_granted'
  | 'org.module_revoked'
  | 'org.governance_designation_changed'
  | 'system.responsibles_changed'
  | 'system.oversight_documented'
  | 'system.use_suspended'
  | 'system.use_resumed'
  | 'system.notice_recorded'
  | 'system.log_retention_updated'
  | 'system.reevaluation_dismissed'
  | 'system.post_biometric_updated'
  | 'system.provider_classification_updated'
  | 'org.sgai_obligation_updated'
  | 'org.sgai_scope_updated'
  | 'org.document_changed'
  | 'org.context_updated'
  | 'org.committee_session_scheduled'
  | 'org.committee_session_updated'
  | 'org.committee_session_closed'
  | 'org.committee_session_cancelled'
  | 'system.input_data_updated'
  | 'system.monitoring_plan_updated'
  | 'system.operation_check_recorded'
  | 'system.hitl_decisions_imported'
  | 'system.hitl_report_generated'
  | 'member.training_added'
  | 'member.training_removed'
  // Sesiones
  | 'session.revoked'
  | 'session.all_revoked'
  // API Keys
  | 'api_key.created'
  | 'api_key.revoked'
  // Webhooks
  | 'webhook.created'
  | 'webhook.deleted'
  // Conectores
  | 'connector.created'
  | 'connector.updated'
  | 'connector.deleted'
  | 'connector.sync_requested'
  | 'approval_policy.saved'
  | 'approval_policy.deleted'
  | 'approval.decided'
  | 'approval.cancelled'
  | 'approval_delegation.created'
  | 'approval_delegation.revoked'
  | 'webhook.tested'
  // Seguridad
  | 'org.security_updated'
  // Tareas — evidencias (van al audit_log global por valor documental)
  | 'task.attachment_uploaded'
  | 'task.attachment_deleted'
  | 'task.comment_added'

export interface AuditEvent {
  organization_id: string
  actor_id?:       string
  actor_name?:     string
  actor_email?:    string
  action:          AuditAction
  target_type?:    'member' | 'invitation' | 'organization' | 'committee' | 'session' | 'module' | 'document'
  target_id?:      string
  target_label?:   string                       // nombre legible: email, nombre, etc.
  metadata?:       Record<string, unknown>      // contexto extra: prev_role, new_role, count…
  ip_address?:     string
}

/**
 * Registra un evento de auditoría de forma segura (fire-and-forget).
 * Nunca lanza excepción: los fallos se registran en consola solamente.
 */
export async function logAuditEvent(event: AuditEvent): Promise<void> {
  try {
    const admin = createAdminFluxionClient()
    const { error } = await admin.from('audit_log').insert({
      organization_id: event.organization_id,
      actor_id:        event.actor_id        ?? null,
      actor_name:      event.actor_name      ?? null,
      actor_email:     event.actor_email     ?? null,
      action:          event.action,
      target_type:     event.target_type     ?? null,
      target_id:       event.target_id       ?? null,
      target_label:    event.target_label    ?? null,
      metadata:        event.metadata        ?? null,
      ip_address:      event.ip_address      ?? null,
      created_at:      new Date().toISOString(),
    })
    if (error) {
      console.error('[audit] Insert error:', error.message)
    }
  } catch (err) {
    console.error('[audit] Unexpected error:', err)
  }
}
