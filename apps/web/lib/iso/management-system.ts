/**
 * Sistema de gestión ISO/IEC 42001 de la organización (B20a, DP-09).
 *
 * Se siguen a nivel de organización las 10 cláusulas del catálogo y, desde el
 * recorrido (rediseño, fase 6), la política (§5.2) y los roles (§5.3), que el
 * catálogo no tiene. Decisión del responsable (2026-10-28): proponen «Resuelta» cuando la aplicación tiene
 * datos que lo acreditan; si no, por las evidencias de los tipos obligatorios
 * del catálogo (como las obligaciones del sistema, B17e1).
 *
 * Módulo puro.
 */

/** Cláusulas en el orden de la norma. */
export const SGAI_CLAUSES = [
  'ISO42001-5.2', 'ISO42001-5.3',
  'ISO42001-6.1.4', 'ISO42001-6.2', 'ISO42001-7.1', 'ISO42001-7.2', 'ISO42001-8.1',
  'ISO42001-8.2', 'ISO42001-9.1', 'ISO42001-9.2', 'ISO42001-9.3', 'ISO42001-10.2',
] as const

export type SgaiClause = typeof SGAI_CLAUSES[number]

/** Nombre de cada cláusula. La descripción sale del catálogo; aquí, la de las que no están en él. */
export const SGAI_CLAUSE_INFO: Record<SgaiClause, { clause: string; title: string; description?: string }> = {
  'ISO42001-5.2': { clause: '§5.2', title: 'Política de IA', description: 'La dirección establece una política de IA adecuada a la organización, la documenta y la comunica.' },
  'ISO42001-5.3': { clause: '§5.3', title: 'Roles, responsabilidades y autoridades', description: 'La dirección asigna y comunica quién responde del sistema de gestión y quién informa de su desempeño.' },
  'ISO42001-6.1.4': { clause: '§6.1.4', title: 'Evaluación de impacto de la IA' },
  'ISO42001-6.2': { clause: '§6.2', title: 'Objetivos del sistema de gestión' },
  'ISO42001-7.1': { clause: '§7.1', title: 'Recursos' },
  'ISO42001-7.2': { clause: '§7.2', title: 'Competencia y formación' },
  'ISO42001-8.1': { clause: '§8.1', title: 'Planificación y control operacional' },
  'ISO42001-8.2': { clause: '§8.2', title: 'Evaluación de riesgos de IA' },
  'ISO42001-9.1': { clause: '§9.1', title: 'Seguimiento, medición y análisis' },
  'ISO42001-9.2': { clause: '§9.2', title: 'Auditoría interna' },
  'ISO42001-9.3': { clause: '§9.3', title: 'Revisión por la dirección' },
  'ISO42001-10.2': { clause: '§10.2', title: 'No conformidad y acción correctiva' },
}

export type SgaiStatus = 'pending' | 'in_progress' | 'resolved'

export const SGAI_STATUS_LABEL: Record<SgaiStatus, string> = {
  pending: 'Pendiente',
  in_progress: 'En curso',
  resolved: 'Resuelta',
}

/**
 * Cláusulas resueltas y total. La fila de una cláusula no existe hasta que se
 * guarda por primera vez: sin fila, cuenta como pendiente.
 */
export function sgaiClauseSummary(rows: ReadonlyArray<{ obligation_code: string; status: string }>): { resolved: number; total: number } {
  const resueltas = new Set(rows.filter((r) => r.status === 'resolved').map((r) => r.obligation_code))
  return { resolved: SGAI_CLAUSES.filter((c) => resueltas.has(c)).length, total: SGAI_CLAUSES.length }
}

/** Meses que vale una revisión por la dirección para proponer el §9.3. */
export const MANAGEMENT_REVIEW_MONTHS = 12

export type SgaiFacts = {
  /** Sistemas del alcance de la Declaración que no están retirados. */
  inScopeSystems: number
  /** De ellos, con la evaluación de riesgos vigente aprobada. */
  riskEvaluationApproved: number
  /** De ellos, con la AISIA aprobada. */
  aisiaApproved: number
  activeMembers: number
  /** Miembros activos con alfabetización en IA válida (B24). */
  literacyMembers: number
  /** Última revisión por la dirección celebrada (B20c); null si no hay. */
  lastManagementReviewAt: string | null
  /** El control A.2.2 (Política de IA) está implantado en la Declaración. */
  policyControlImplemented: boolean
  /** Miembros activos con el rol Responsable del SGAI. */
  sgaiManagers: string[]
}

export type SgaiProposal = { status: 'resolved'; reason: string }

function sumarMeses(iso: string, meses: number): string {
  const d = new Date(iso)
  d.setUTCMonth(d.getUTCMonth() + meses)
  return d.toISOString()
}

/** Propuesta a partir de los datos de la aplicación; null si no los hay. */
export function sgaiDataProposal(code: string, f: SgaiFacts, nowIso: string): SgaiProposal | null {
  switch (code) {
    case 'ISO42001-5.2':
      return f.policyControlImplemented
        ? { status: 'resolved', reason: 'El control A.2.2 (Política de IA) está implantado en la Declaración de Aplicabilidad.' }
        : null
    case 'ISO42001-5.3':
      return f.sgaiManagers.length > 0
        ? { status: 'resolved', reason: `Rol de Responsable del SGAI asignado a ${f.sgaiManagers.join(', ')}.` }
        : null
    case 'ISO42001-8.2':
      return f.inScopeSystems > 0 && f.riskEvaluationApproved >= f.inScopeSystems
        ? { status: 'resolved', reason: `Evaluación de riesgos aprobada en los ${f.inScopeSystems} sistemas del alcance.` }
        : null
    case 'ISO42001-6.1.4':
      return f.inScopeSystems > 0 && f.aisiaApproved >= f.inScopeSystems
        ? { status: 'resolved', reason: `AISIA aprobada en los ${f.inScopeSystems} sistemas del alcance.` }
        : null
    case 'ISO42001-7.2':
      return f.activeMembers > 0 && f.literacyMembers >= f.activeMembers
        ? { status: 'resolved', reason: `Los ${f.activeMembers} miembros activos tienen alfabetización en IA válida.` }
        : null
    case 'ISO42001-9.3':
      return f.lastManagementReviewAt && sumarMeses(f.lastManagementReviewAt, MANAGEMENT_REVIEW_MONTHS) >= nowIso
        ? { status: 'resolved', reason: `Revisión por la dirección celebrada el ${new Date(f.lastManagementReviewAt).toLocaleDateString('es-ES')}.` }
        : null
    default:
      return null
  }
}
