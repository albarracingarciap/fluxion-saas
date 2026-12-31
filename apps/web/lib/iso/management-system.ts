/**
 * Sistema de gestión ISO/IEC 42001 de la organización (B20a, DP-09).
 *
 * Se siguen a nivel de organización las 27 cláusulas de los capítulos 4 a 10
 * (C-03, D-1; decisión del responsable, 2026-12-30). Once están en el catálogo
 * (la §5.2, desde C-02), con sus tipos de evidencia; el texto de las demás está aquí. Las que se
 * trabajan en otra pantalla llevan su enlace. Se propone «Resuelta» cuando la
 * aplicación tiene datos que lo acreditan; si no, por las evidencias de los
 * tipos obligatorios del catálogo (como las obligaciones del sistema, B17e1).
 *
 * Módulo puro.
 */

import { CONTEXT_HREF, contextProposalReason, PARTIES_HREF, type ContextFacts } from './context'
import { SCOPE_DOC_HREF, type ScopeDocumentFact } from '../documents/org-scope'
import { SYSTEM_DOC_HREF, type SystemDocumentFact } from '../documents/org-system'
import { isPolicyCurrent, type PolicyFact } from '../soa/proposals'

/** Cláusulas en el orden de la norma. */
export const SGAI_CLAUSES = [
  'ISO42001-4.1', 'ISO42001-4.2', 'ISO42001-4.3', 'ISO42001-4.4',
  'ISO42001-5.1', 'ISO42001-5.2', 'ISO42001-5.3',
  'ISO42001-6.1.1', 'ISO42001-6.1.2', 'ISO42001-6.1.3', 'ISO42001-6.1.4', 'ISO42001-6.2', 'ISO42001-6.3',
  'ISO42001-7.1', 'ISO42001-7.2', 'ISO42001-7.3', 'ISO42001-7.4', 'ISO42001-7.5',
  'ISO42001-8.1', 'ISO42001-8.2', 'ISO42001-8.3', 'ISO42001-8.4',
  'ISO42001-9.1', 'ISO42001-9.2', 'ISO42001-9.3',
  'ISO42001-10.1', 'ISO42001-10.2',
] as const

export type SgaiClause = typeof SGAI_CLAUSES[number]

type ClauseInfo = {
  clause: string
  title: string
  /** Solo de las que no están en el catálogo; la de las demás sale de él. */
  description?: string
  /** Dónde se trabaja, si es en otra pantalla. */
  links?: ReadonlyArray<{ label: string; href: string }>
}

export const SGAI_CLAUSE_INFO: Record<SgaiClause, ClauseInfo> = {
  'ISO42001-4.1': { clause: '§4.1', title: 'Contexto de la organización',
    description: 'Cuestiones externas e internas que afectan al sistema de gestión, incluido si el cambio climático es pertinente, y papel de la organización frente a la IA.',
    links: [{ label: 'Contexto', href: CONTEXT_HREF }, { label: 'Perfil regulatorio', href: '/organizacion?tab=perfil-regulatorio' }] },
  'ISO42001-4.2': { clause: '§4.2', title: 'Partes interesadas y sus requisitos',
    description: 'Quién tiene interés en cómo se usa la IA, qué requisitos plantea y cuáles se atienden en el sistema de gestión.',
    links: [{ label: 'Partes interesadas', href: PARTIES_HREF }] },
  'ISO42001-4.3': { clause: '§4.3', title: 'Alcance del sistema de gestión',
    description: 'Límites del sistema de gestión, documentados y coherentes con el contexto y las partes interesadas.',
    links: [{ label: 'Documento de alcance', href: SCOPE_DOC_HREF }] },
  'ISO42001-4.4': { clause: '§4.4', title: 'Sistema de gestión de la IA',
    description: 'El sistema de gestión está establecido, se mantiene y se mejora, con sus procesos y la relación entre ellos.',
    links: [{ label: 'Descripción del sistema de gestión', href: SYSTEM_DOC_HREF }] },
  'ISO42001-5.1': { clause: '§5.1', title: 'Liderazgo y compromiso',
    description: 'La dirección integra el sistema de gestión en la actividad, aporta recursos y comunica su importancia.',
    links: [{ label: 'Comités', href: '/organizacion?tab=comites' }] },
  'ISO42001-5.2': { clause: '§5.2', title: 'Política de IA',
    description: 'La dirección establece una política de IA adecuada a la organización, la documenta y la comunica.',
    links: [{ label: 'Política de IA', href: '/plantillas/sgai-iso42001/documentos/ai_policy' }, { label: 'Declaración de Aplicabilidad', href: '/plantillas/soa-iso42001' }] },
  'ISO42001-5.3': { clause: '§5.3', title: 'Roles, responsabilidades y autoridades',
    description: 'La dirección asigna y comunica quién responde del sistema de gestión y quién informa de su desempeño.',
    links: [{ label: 'Usuarios y roles', href: '/usuarios' }, { label: 'Gobernanza', href: '/organizacion?tab=gobernanza' }] },
  'ISO42001-6.1.1': { clause: '§6.1.1', title: 'Riesgos y oportunidades',
    description: 'Riesgos y oportunidades del propio sistema de gestión, y criterios para decidir qué riesgo de IA es aceptable.',
    links: [{ label: 'Perfil regulatorio', href: '/organizacion?tab=perfil-regulatorio' }] },
  'ISO42001-6.1.2': { clause: '§6.1.2', title: 'Proceso de evaluación de riesgos de IA',
    description: 'Cómo se identifican, analizan y valoran los riesgos de IA, con resultados comparables entre evaluaciones.',
    links: [{ label: 'Evaluaciones', href: '/evaluaciones' }] },
  'ISO42001-6.1.3': { clause: '§6.1.3', title: 'Proceso de tratamiento de riesgos de IA',
    description: 'Cómo se eligen las opciones de tratamiento y sus controles, y cómo se contrastan con el Anexo A en la Declaración de Aplicabilidad.',
    links: [{ label: 'Planes', href: '/planes' }, { label: 'Declaración de Aplicabilidad', href: '/plantillas/soa-iso42001' }] },
  'ISO42001-6.1.4': { clause: '§6.1.4', title: 'Evaluación de impacto de la IA', links: [{ label: 'Sistemas de IA', href: '/inventario' }] },
  'ISO42001-6.2': { clause: '§6.2', title: 'Objetivos del sistema de gestión' },
  'ISO42001-6.3': { clause: '§6.3', title: 'Planificación de cambios',
    description: 'Los cambios del sistema de gestión se deciden y se hacen de forma planificada.' },
  'ISO42001-7.1': { clause: '§7.1', title: 'Recursos' },
  'ISO42001-7.2': { clause: '§7.2', title: 'Competencia y formación', links: [{ label: 'Usuarios y roles', href: '/usuarios' }] },
  'ISO42001-7.3': { clause: '§7.3', title: 'Toma de conciencia',
    description: 'Quienes trabajan para la organización conocen la política de IA, su contribución y las consecuencias de no cumplir.' },
  'ISO42001-7.4': { clause: '§7.4', title: 'Comunicación',
    description: 'Qué se comunica sobre el sistema de gestión, cuándo, a quién y cómo, dentro y fuera de la organización.' },
  'ISO42001-7.5': { clause: '§7.5', title: 'Información documentada',
    description: 'Los documentos del sistema de gestión se identifican, revisan, aprueban, protegen y conservan.',
    links: [{ label: 'Documentos', href: '/plantillas/sgai-iso42001/documentos' }, { label: 'Evidencias', href: '/evidencias' }] },
  'ISO42001-8.1': { clause: '§8.1', title: 'Planificación y control operacional', links: [{ label: 'Sistemas de IA', href: '/inventario' }] },
  'ISO42001-8.2': { clause: '§8.2', title: 'Evaluación de riesgos de IA', links: [{ label: 'Evaluaciones', href: '/evaluaciones' }] },
  'ISO42001-8.3': { clause: '§8.3', title: 'Aplicación del tratamiento de riesgos',
    description: 'Los planes de tratamiento se aplican y se comprueba que han funcionado.',
    links: [{ label: 'Planes', href: '/planes' }] },
  'ISO42001-8.4': { clause: '§8.4', title: 'Evaluaciones de impacto periódicas',
    description: 'La evaluación de impacto se repite con la periodicidad prevista y cuando hay cambios importantes.',
    links: [{ label: 'Sistemas de IA', href: '/inventario' }] },
  'ISO42001-9.1': { clause: '§9.1', title: 'Seguimiento, medición y análisis', links: [{ label: 'Inicio', href: '/dashboard' }, { label: 'Gaps', href: '/gaps' }] },
  'ISO42001-9.2': { clause: '§9.2', title: 'Auditoría interna' },
  'ISO42001-9.3': { clause: '§9.3', title: 'Revisión por la dirección' },
  'ISO42001-10.1': { clause: '§10.1', title: 'Mejora continua',
    description: 'La organización mejora de forma continua la idoneidad, la adecuación y la eficacia del sistema de gestión.',
    links: [{ label: 'Comités', href: '/organizacion?tab=comites' }] },
  'ISO42001-10.2': { clause: '§10.2', title: 'No conformidad y acción correctiva', links: [{ label: 'Incidentes', href: '/incidentes' }] },
}

/** Las 12 que se seguían antes de completar la norma: explican el cambio de total. */
const ANTERIORES: ReadonlySet<string> = new Set<SgaiClause>([
  'ISO42001-5.2', 'ISO42001-5.3', 'ISO42001-6.1.4', 'ISO42001-6.2', 'ISO42001-7.1', 'ISO42001-7.2',
  'ISO42001-8.1', 'ISO42001-8.2', 'ISO42001-9.1', 'ISO42001-9.2', 'ISO42001-9.3', 'ISO42001-10.2',
])

/** Hay cláusulas resueltas de antes y ninguna de las añadidas: el avance ha bajado sin que nadie toque nada. */
export function sgaiTotalChanged(rows: ReadonlyArray<{ code: string; status: SgaiStatus }>): boolean {
  const resueltas = rows.filter((r) => r.status === 'resolved')
  return resueltas.length > 0 && resueltas.every((r) => ANTERIORES.has(r.code))
}

const CAPITULOS: Record<string, string> = {
  4: 'Contexto', 5: 'Liderazgo', 6: 'Planificación', 7: 'Apoyo', 8: 'Operación', 9: 'Evaluación del desempeño', 10: 'Mejora',
}

/** Agrupa por capítulo de la norma lo que lleve `code`, sin cambiar el orden. */
export function byChapter<T extends { code: string }>(items: readonly T[]): Array<{ number: string; title: string; items: T[] }> {
  return Object.keys(CAPITULOS)
    .map((number) => ({ number, title: CAPITULOS[number], items: items.filter((i) => i.code.startsWith(`ISO42001-${number}.`)) }))
    .filter((c) => c.items.length > 0)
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

/** Meses que vale una AISIA para proponer el §8.4: los de su revisión anual (B21b). */
export const AISIA_VALID_MONTHS = 12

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
  /** Contexto y partes interesadas (C-06); null si no se pudieron leer. */
  context: ContextFacts | null
  /** Política de IA vigente con su PDF como evidencia (C-05); null si no la hay. */
  policy: PolicyFact | null
  /** Miembros activos con el rol Responsable del SGAI. */
  sgaiManagers: string[]
  /** Documento de alcance vigente (C-07), y si tiene los mismos sistemas que hay ahora en el alcance; null si no lo hay. */
  scopeDocument: (Omit<ScopeDocumentFact, 'systems'> & { sameSystems: boolean }) | null
  /** Descripción del sistema de gestión vigente (C-09); null si no la hay. */
  systemDocument: SystemDocumentFact | null
  soaApproved: boolean
  /** Sistemas del alcance con el plan de tratamiento aprobado. */
  planApproved: number
  /** De ellos, sin mitigaciones abiertas. */
  planApplied: number
  /** Sistemas del alcance con la AISIA aprobada hace menos de 12 meses. */
  aisiaCurrent: number
}

export type SgaiProposal = { status: 'resolved'; reason: string }

export function sumarMeses(iso: string, meses: number): string {
  const d = new Date(iso)
  d.setUTCMonth(d.getUTCMonth() + meses)
  return d.toISOString()
}

/** Propuesta a partir de los datos de la aplicación; null si no los hay. */
export function sgaiDataProposal(code: string, f: SgaiFacts, nowIso: string): SgaiProposal | null {
  const enTodos = (n: number) => f.inScopeSystems > 0 && n >= f.inScopeSystems
  const alcance = f.inScopeSystems === 1 ? 'el sistema del alcance' : `los ${f.inScopeSystems} sistemas del alcance`
  const propone = (si: boolean, reason: string): SgaiProposal | null => (si ? { status: 'resolved', reason } : null)
  switch (code) {
    case 'ISO42001-4.1':
    case 'ISO42001-4.2': {
      const motivo = f.context && contextProposalReason(code, f.context)
      return motivo ? { status: 'resolved', reason: motivo } : null
    }
    case 'ISO42001-4.3': {
      const d = f.scopeDocument
      if (!d || !d.sameSystems || f.inScopeSystems === 0 || (d.reviewDue !== null && d.reviewDue < nowIso.slice(0, 10))) return null
      return { status: 'resolved', reason: `Documento de alcance, versión ${d.version}, aprobado el ${new Date(d.approvedAt).toLocaleDateString('es-ES')}, con ${f.inScopeSystems === 1 ? 'el mismo sistema de IA que hay ahora' : `los mismos ${f.inScopeSystems} sistemas de IA que hay ahora`} dentro.` }
    }
    case 'ISO42001-4.4': {
      // Un relevo de personas no invalida la descripción: se avisa y se sigue proponiendo.
      const d = f.systemDocument
      if (!d || (d.reviewDue !== null && d.reviewDue < nowIso.slice(0, 10))) return null
      return { status: 'resolved', reason: `Descripción del sistema de gestión, versión ${d.version}, aprobada el ${new Date(d.approvedAt).toLocaleDateString('es-ES')}.${d.changes ? ` Ha habido cambios después: ${d.changes}` : ''}` }
    }
    case 'ISO42001-6.1.2':
      return propone(enTodos(f.riskEvaluationApproved), `El proceso se ha aplicado en ${alcance}, con la evaluación de riesgos aprobada.`)
    case 'ISO42001-6.1.3':
      return propone(f.soaApproved && enTodos(f.planApproved), `Plan de tratamiento aprobado en ${alcance} y Declaración de Aplicabilidad aprobada.`)
    case 'ISO42001-8.3':
      return propone(enTodos(f.planApplied), `Plan de tratamiento aprobado y sin mitigaciones abiertas en ${alcance}.`)
    case 'ISO42001-8.4':
      return propone(enTodos(f.aisiaCurrent), `AISIA aprobada hace menos de ${AISIA_VALID_MONTHS} meses en ${alcance}.`)
    case 'ISO42001-5.2':
      // La propuesta recuerda lo que la política aprobada no acredita (C-05).
      if (isPolicyCurrent(f.policy, nowIso.slice(0, 10))) {
        return { status: 'resolved', reason: `Política de IA, versión ${f.policy.version}, aprobada el ${new Date(f.policy.approvedAt).toLocaleDateString('es-ES')}. Falta acreditar su comunicación dentro de la organización y a las partes interesadas.` }
      }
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
