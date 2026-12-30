/**
 * Documentos de la organización (C-04): quién los redacta, qué versión está
 * vigente y quién falta para aprobarlos.
 *
 * Los permisos se repiten en la base de datos (`can_edit_org_documents`,
 * migración 20261230110000).
 *
 * Módulo puro.
 */

export const ORG_DOCUMENT_EDIT_ROLES = ['org_admin', 'sgai_manager', 'caio', 'compliance_analyst'] as const

export type OrgDocumentRow = { id: string; status: string; version: number; approved_at: string | null }

/** La versión vigente (aprobada) y la que se está preparando. Las sustituidas no cuentan. */
export function orgVersions<T extends OrgDocumentRow>(rows: readonly T[]): { current: T | null; working: T | null } {
  return {
    current: rows.find((r) => r.status === 'approved') ?? null,
    working: rows.find((r) => r.status === 'draft' || r.status === 'in_review') ?? null,
  }
}

/** Fecha (AAAA-MM-DD) en la que toca revisar un documento aprobado. */
export function reviewDueOn(approvedAt: string, validityMonths: number): string {
  const d = new Date(approvedAt)
  const dia = d.getUTCDate()
  d.setUTCMonth(d.getUTCMonth() + validityMonths)
  // 31 de enero + 1 mes es el último día de febrero, no marzo.
  if (d.getUTCDate() !== dia) d.setUTCDate(0)
  return d.toISOString().slice(0, 10)
}

export type ApprovalStep = {
  approver_type: string
  approver_ref: string
  kind?: string
  quorum?: number | null
}

export type ApprovalMember = { id: string; roles: readonly string[]; committees: readonly string[] }

/**
 * Pasos que no podría resolver nadie: quien pide o redacta no decide, el
 * Auditor tampoco, y un comité necesita su quórum. `steps` son los de la
 * solicitud ya resuelta, tal como los congelaría el motor.
 */
export function stepsWithoutApprover(params: {
  steps: readonly ApprovalStep[]
  /** Miembros activos. */
  members: readonly ApprovalMember[]
  /** Perfiles que piden o redactan. */
  preparers: readonly string[]
  authorCanApprove: boolean
}): ApprovalStep[] {
  const pueden = params.members.filter((m) =>
    !m.roles.includes('auditor') && (params.authorCanApprove || !params.preparers.includes(m.id)))
  return params.steps.filter((s) => {
    const n = pueden.filter((m) =>
      s.approver_type === 'role' ? m.roles.includes(s.approver_ref)
        : s.approver_type === 'profile' ? m.id === s.approver_ref
          : m.committees.includes(s.approver_ref)).length
    return n < Math.max(1, s.quorum ?? 1)
  })
}
