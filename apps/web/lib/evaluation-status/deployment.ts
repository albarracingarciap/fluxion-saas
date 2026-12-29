/**
 * Plan de despliegue de un sistema de alto riesgo (B18b, informe del flujo de
 * trabajo, fase 2).
 *
 * Lo que el responsable del despliegue tiene que tener antes de poner en
 * servicio un sistema de alto riesgo (AI Act, Art. 26 y 27). Solo aplica si el
 * sistema es de alto riesgo y la organización tiene el rol de responsable del
 * despliegue.
 *
 * Decisiones del responsable (2026-10-27):
 *   - pasar a producción sin completarlo no bloquea (decisión 2), pero pide
 *     confirmación y motivo antes de guardar (C-30);
 *   - el marcado CE se acredita con la declaración UE de conformidad del
 *     proveedor (Art. 47) adjunta y válida, sin campo propio;
 *   - una práctica prohibida no se puede poner en Producción ni en Piloto
 *     (`prohibitedStatusError`).
 *
 * B27 (2026-10-28): el registro del proveedor en la base de datos de la UE se
 * exige a todo responsable del despliegue de alto riesgo del Anexo III que no
 * es el proveedor, salvo infraestructura crítica (registro nacional). Si la
 * organización es autoridad pública, sin registro no debe usarlo (Art. 26.8).
 *
 * Las obligaciones del Art. 26 cuentan si el sistema las tiene (aceptadas y no
 * excluidas); si no las tiene, no aplican. Módulo puro.
 */

import { applicabilityFacts, documentApplicability, type ApplicabilityFacts } from '@/lib/documents/applicability'

/** Estado de una obligación del Art. 26 en el sistema: null si no la tiene o está excluida. */
export type DeploymentObligation = 'resolved' | 'open' | null

export type DeploymentPlanFacts = {
  systemId: string
  level: string | null
  valueChainRoles: readonly string[]
  /** Documentación del proveedor válida, por tipo (B16a, B17e1). */
  providerInstructions: boolean
  providerDeclaration: boolean
  /**
   * Registro del proveedor en la base de datos de la UE adjunto y válido (B27);
   * null si no se exige.
   */
  providerRegistration?: { registered: boolean; publicBody: boolean } | null
  /** Supervisión humana documentada: competencia, formación y autoridad (B24). */
  oversightDocumented: boolean
  /** null si la FRIA no aplica (DP-11). */
  fria: { approved: boolean; notified: boolean } | null
  /** AI-ACT-ART26-4, 26-5 (B28), 26-7 y 26-11. */
  inputData: DeploymentObligation
  monitoring?: DeploymentObligation
  workersInformed: DeploymentObligation
  affectedInformed: DeploymentObligation
}

export type DeploymentItem = { key: string; label: string; done: boolean; href: string }

export type DeploymentPlan = {
  items: DeploymentItem[]
  complete: boolean
  missing: DeploymentItem[]
}

export function deploymentPlanApplies(level: string | null, valueChainRoles: readonly string[]): boolean {
  return level === 'high' && valueChainRoles.includes('deployer')
}

export function deploymentPlan(f: DeploymentPlanFacts): DeploymentPlan | null {
  if (!deploymentPlanApplies(f.level, f.valueChainRoles)) return null
  const base = `/inventario/${f.systemId}`
  const obligaciones = `${base}?tab=obligaciones`
  const proveedor = `${base}/expediente/annex_iv`

  const items: DeploymentItem[] = [
    { key: 'instrucciones', label: 'Instrucciones de uso del proveedor verificadas (Art. 13 y 26.1)', done: f.providerInstructions, href: proveedor },
    { key: 'declaracion', label: 'Declaración UE de conformidad del proveedor verificada: marcado CE (Art. 47 y 48)', done: f.providerDeclaration, href: proveedor },
    { key: 'supervision', label: 'Supervisión humana documentada: competencia, formación y autoridad (Art. 26.2)', done: f.oversightDocumented, href: base },
  ]
  if (f.fria) {
    items.push({ key: 'fria', label: 'FRIA aprobada y notificada a la autoridad (Art. 27)', done: f.fria.approved && f.fria.notified, href: `${base}/expediente/fria` })
  }
  if (f.providerRegistration) {
    items.push({
      key: 'registro_proveedor',
      label: f.providerRegistration.publicBody
        ? 'Sistema registrado por el proveedor en la base de datos de la UE: sin registro no se puede usar (Art. 49 y 26.8)'
        : 'Sistema registrado por el proveedor en la base de datos de la UE (Art. 49)',
      done: f.providerRegistration.registered,
      href: proveedor,
    })
  }
  const obligacion = (key: string, label: string, estado: DeploymentObligation) => {
    if (estado) items.push({ key, label, done: estado === 'resolved', href: obligaciones })
  }
  obligacion('datos_entrada', 'Datos de entrada pertinentes y representativos (Art. 26.4)', f.inputData)
  obligacion('vigilancia', 'Funcionamiento vigilado según las instrucciones (Art. 26.5)', f.monitoring ?? null)
  obligacion('trabajadores', 'Trabajadores y sus representantes informados (Art. 26.7)', f.workersInformed)
  obligacion('afectados', 'Personas afectadas informadas (Art. 26.11)', f.affectedInformed)

  const missing = items.filter((i) => !i.done)
  return { items, complete: missing.length === 0, missing }
}

/** Estados en los que el sistema está en servicio o en pruebas reales. */
const EN_SERVICIO = new Set(['produccion', 'piloto'])

/** Error si se intenta poner en servicio una práctica prohibida; null si se admite. */
export function prohibitedStatusError(status: string | null | undefined, levels: ReadonlyArray<string | null | undefined>): string | null {
  if (!status || !EN_SERVICIO.has(status)) return null
  if (!levels.includes('prohibited')) return null
  return 'Práctica prohibida (AI Act, Art. 5): el sistema no se puede poner en Producción ni en Piloto. Retíralo o rediséñalo y vuelve a clasificarlo.'
}

/**
 * B27: registro del proveedor, si la organización no es la proveedora y el
 * sistema es del Anexo III fuera de la infraestructura crítica (registro nacional).
 */
export function providerRegistrationRequired(facts: ApplicabilityFacts): boolean {
  const puntos = facts.highRiskRoute?.annex === 'III' ? facts.highRiskRoute.points : []
  return !facts.valueChainRoles.includes('provider') && puntos.some((p) => p !== '2')
}

/**
 * Plan de despliegue de un sistema que aún no está guardado (alta): sin
 * documentación, supervisión ni FRIA, y con las obligaciones que propone el
 * motor sin resolver.
 */
export function newSystemDeploymentPlan(row: Record<string, unknown>, obligationCodes: readonly string[]): DeploymentPlan | null {
  const facts = applicabilityFacts(row)
  const obligacion = (code: string): DeploymentObligation => (obligationCodes.includes(code) ? 'open' : null)
  return deploymentPlan({
    systemId: 'nuevo',
    level: facts.level,
    valueChainRoles: facts.valueChainRoles,
    providerInstructions: false,
    providerDeclaration: false,
    providerRegistration: providerRegistrationRequired(facts) ? { registered: false, publicBody: facts.publicBody === true } : null,
    oversightDocumented: false,
    fria: documentApplicability('fria', facts).mode === 'redactar' ? { approved: false, notified: false } : null,
    inputData: obligacion('AI-ACT-ART26-4'),
    monitoring: obligacion('AI-ACT-ART26-5'),
    workersInformed: obligacion('AI-ACT-ART26-7'),
    affectedInformed: obligacion('AI-ACT-ART26-11'),
  })
}

// ── Paso a producción (C-30) ────────────────────────────────────────────────

export const PRODUCTION_REASON_MIN = 10

/** Lo que devuelve el guardado cuando falta confirmar: no se ha guardado nada. */
export type ProductionConfirmationRequest = { missing: string[]; error: string | null }

/**
 * ¿Hay que confirmar el paso a Producción antes de guardar? Con el plan de
 * despliegue incompleto se piden confirmación y motivo; no bloquea (decisión 2).
 * Null si se puede guardar.
 */
export function productionConfirmationNeeded(plan: DeploymentPlan | null, reason: unknown): ProductionConfirmationRequest | null {
  if (!plan || plan.complete) return null
  const texto = typeof reason === 'string' ? reason.trim() : ''
  if (texto.length >= PRODUCTION_REASON_MIN) return null
  return {
    missing: plan.missing.map((i) => i.label),
    error: texto.length > 0 ? `Explica el motivo con al menos ${PRODUCTION_REASON_MIN} caracteres.` : null,
  }
}

/** Constancia en el historial de un paso a Producción confirmado; null si el plan está completo. */
export function productionHistory(plan: DeploymentPlan | null, reason: unknown): { summary: string; payload: { missing: string[]; reason: string } } | null {
  if (!plan || plan.complete) return null
  const motivo = String(reason ?? '').trim()
  return {
    summary: `Confirmado con este motivo: «${motivo}». Faltaba: ${plan.missing.map((i) => i.label).join('; ')}.`,
    payload: { missing: plan.missing.map((i) => i.key), reason: motivo },
  }
}
