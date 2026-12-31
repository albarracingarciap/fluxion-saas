/**
 * Propuestas de estado de la Declaración de Aplicabilidad (B17e2, F-11, GAP-29).
 *
 * Un control del Anexo A propone «Implantado» cuando todos los sistemas
 * vinculados a él tienen en su plan de tratamiento una acción de mitigación
 * completada, con evidencia válida, cuyo control sale de una plantilla que
 * corresponde a ese control del Anexo A
 * (`compliance.control_template_soa_controls`) o es un control propio con ese
 * equivalente indicado (C-16). Es la misma regla de «todos los sistemas
 * vinculados» que la AISIA (`lib/aisia/soa-sync.ts`).
 *
 * La propuesta no cambia nada sola: se acepta en la Declaración.
 *
 * Módulo puro.
 */

/** Acción del plan de tratamiento de un sistema, con lo que decide la propuesta. */
export type PlanControlFact = {
  systemId: string
  /** Plantilla de la que sale el control de la acción (null si es un control libre). */
  templateId: string | null
  templateCode: string | null
  /** Control propio: su título y los controles del Anexo A a los que equivale (C-16). */
  customTitle?: string | null
  customCodes?: readonly string[]
  option: string
  status: string
  /** Estado de la evidencia de la acción (null si no tiene). */
  evidenceStatus: string | null
}

export type SoaProposalControl = {
  code: string
  isApplicable: boolean
  status: string
  linkedSystemIds: readonly string[]
}

export type SoaProposal = {
  status: 'implemented'
  /** Por qué, en una frase; queda en las observaciones del control al aceptarla. */
  reason: string
  /** Evidencia que lo acredita, si la propuesta la conoce (C-05). */
  evidenceId?: string
}

/** Política de IA o procedimiento vigente de la organización (C-05, C-25). */
export type PolicyFact = {
  version: number
  approvedAt: string
  /** AAAA-MM-DD; null si la plantilla no tiene vigencia. */
  reviewDue: string | null
  /** Evidencia válida con el PDF de la versión vigente. */
  evidenceId: string
}

/** La política vale como hecho mientras no se haya pasado su revisión. */
export function isPolicyCurrent(policy: PolicyFact | null | undefined, today: string): policy is PolicyFact {
  return Boolean(policy) && (policy!.reviewDue === null || policy!.reviewDue >= today)
}

/** Controles que acredita la Política de IA (C-05). */
export const POLICY_CONTROLS = ['A.2.2', 'A.2.3', 'A.2.4'] as const

/**
 * Propuesta de los controles A.2.2 a A.2.4 desde la Política de IA aprobada. Son
 * de la organización: no dependen de los sistemas vinculados. A.2.4 (revisión)
 * solo desde la segunda versión: en la primera hay fecha prevista, no revisión.
 */
export function policyControlProposal(
  control: Pick<SoaProposalControl, 'code' | 'isApplicable' | 'status'>,
  policy: PolicyFact | null,
  today: string,
): SoaProposal | null {
  if (!control.isApplicable || CERRADOS.has(control.status) || !isPolicyCurrent(policy, today)) return null
  const cuando = new Date(policy.approvedAt).toLocaleDateString('es-ES')
  const reason = control.code === 'A.2.2' ? `Política de IA, versión ${policy.version}, aprobada el ${cuando}.`
    : control.code === 'A.2.3' ? `La Política de IA, versión ${policy.version}, aprobada el ${cuando}, describe su relación con las demás políticas.`
      : control.code === 'A.2.4' && policy.version > 1 ? `Política de IA revisada: versión ${policy.version} aprobada el ${cuando}.`
        : null
  return reason ? { status: 'implemented', reason, evidenceId: policy.evidenceId } : null
}

/** Controles que acredita un procedimiento, con su plantilla (C-25). */
export const PROCEDURE_CONTROLS = {
  'A.6.1.3': { key: 'responsible_development', label: 'Desarrollo responsable de la IA' },
  'A.9.2': { key: 'responsible_use', label: 'Uso responsable de la IA' },
} as const

export type ProcedureControl = keyof typeof PROCEDURE_CONTROLS
export const isProcedureControl = (code: string): code is ProcedureControl => code in PROCEDURE_CONTROLS

/** Propuesta de A.6.1.3 y A.9.2 desde su procedimiento aprobado. Tampoco depende de los sistemas vinculados. */
export function procedureControlProposal(
  control: Pick<SoaProposalControl, 'code' | 'isApplicable' | 'status'>,
  procedure: PolicyFact | null,
  today: string,
): SoaProposal | null {
  if (!isProcedureControl(control.code) || !control.isApplicable || CERRADOS.has(control.status)) return null
  if (!isPolicyCurrent(procedure, today)) return null
  const cuando = new Date(procedure.approvedAt).toLocaleDateString('es-ES')
  return {
    status: 'implemented',
    reason: `Procedimiento «${PROCEDURE_CONTROLS[control.code].label}», versión ${procedure.version}, aprobado el ${cuando}.`,
    evidenceId: procedure.evidenceId,
  }
}

const CERRADOS = new Set(['implemented', 'externalized'])

/** Control implantado en el plan: mitigación completada con evidencia válida. */
export function isImplementedPlanControl(fact: PlanControlFact): boolean {
  return fact.option === 'mitigar' && fact.status === 'completed' && fact.evidenceStatus === 'valid'
    && (Boolean(fact.templateId) || (fact.customCodes ?? []).length > 0)
}

/**
 * @param templatesByCode plantillas de control que corresponden a cada control del Anexo A.
 * @param systemNames nombre de cada sistema, para el motivo.
 */
export function soaControlProposal(
  control: SoaProposalControl,
  templatesByCode: Readonly<Record<string, readonly string[]>>,
  facts: readonly PlanControlFact[],
  systemNames: Readonly<Record<string, string>> = {},
): SoaProposal | null {
  if (!control.isApplicable || CERRADOS.has(control.status)) return null
  const plantillas = new Set(templatesByCode[control.code] ?? [])
  if (control.linkedSystemIds.length === 0) return null
  const corresponde = (f: PlanControlFact) =>
    f.templateId ? plantillas.has(f.templateId) : (f.customCodes ?? []).includes(control.code)

  const porSistema: string[] = []
  for (const systemId of control.linkedSystemIds) {
    const codigos = Array.from(new Set(
      facts
        .filter((f) => f.systemId === systemId && isImplementedPlanControl(f) && corresponde(f))
        .map((f) => f.templateCode ?? f.templateId ?? f.customTitle ?? 'control propio'),
    )).sort()
    if (codigos.length === 0) return null
    porSistema.push(`${systemNames[systemId] ?? 'Sistema'} (${codigos.join(', ')})`)
  }

  return {
    status: 'implemented',
    reason: `Control implantado con evidencia válida en el plan de tratamiento de todos los sistemas vinculados: ${porSistema.join('; ')}.`,
  }
}

/** Agrupa la correspondencia plantilla → Anexo A por control del Anexo A. */
export function templatesBySoaCode(rows: ReadonlyArray<{ template_id: string; soa_control_code: string }>): Record<string, string[]> {
  const out: Record<string, string[]> = {}
  for (const r of rows) (out[r.soa_control_code] ??= []).push(r.template_id)
  return out
}
