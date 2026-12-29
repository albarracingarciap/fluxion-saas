import 'server-only'

import { applicabilityFacts, documentApplicability } from '@/lib/documents/applicability'
import { TEMPLATE_META } from '@/lib/documents/templates'
import { pickReferenceEvaluation } from '@/lib/fmea/lifecycle-rules'
import { getReviewStatus, type TreatmentOption } from '@/lib/fmea/treatment-plan'
import { obligationStatuses, summarizeObligations } from '@/lib/obligations/summary'
import { createComplianceClient } from '@/lib/supabase/compliance'
import { deploymentPlan, deploymentPlanApplies, providerRegistrationRequired, type DeploymentObligation, type DeploymentPlan } from './deployment'
import { loadOversightStatus } from '@/lib/governance/oversight-server'
import { loadOperationStatuses } from '@/lib/governance/operation-server'
import { pendingReevaluations } from './reevaluation'
import { loadOpenTriggers, loadReevaluationFacts } from './reevaluation-server'
import { systemStage, type OptionalDocumentFact, type RequiredDocumentFact, type SystemStage } from './stages'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type FluxionClient = any

/** Documentos del expediente que cuentan para «Documentar», además de la AISIA. */
const DOCUMENTOS_ETAPA = ['annex_iv', 'eu_registry', 'post_market_plan', 'fria'] as const
const PLAN_APROBADO = new Set(['approved', 'in_progress', 'closed'])
/** Como en Planes de tratamiento: el plazo cuenta también antes de aprobar el plan. */
const PLAN_TERMINADO = new Set(['closed', 'superseded'])
const MITIGACION_ABIERTA = new Set(['pending', 'in_progress', 'evidence_pending'])
/** Documentación del proveedor (B16a) por etiqueta o por tipo del catálogo (B17e1). */
const TIPO_INSTRUCCIONES = 'EVT-DOC-04'
const TIPO_DECLARACION = 'EVT-DOC-03'

export type SystemStageRow = {
  id: string
  name: string
  status: string
  level: string | null
  stage: SystemStage
  /** Plan de despliegue (B18b): solo alto riesgo con la organización como responsable del despliegue. */
  deployment: DeploymentPlan | null
  /** Personas a las que les toca algo del recorrido (Inicio, rediseño, fase 4). */
  assignees: {
    ownerProfileId: string | null
    /** Usuario que empezó la evaluación que sigue en borrador. */
    evaluatorUserId: string | null
    /** Usuario responsable de cada mitigación sin cerrar. */
    actionOwnerUserIds: Array<string | null>
  }
}

type Sistema = Record<string, unknown> & {
  id: string
  name: string
  status: string
  aiact_result: { scope?: string; level?: string | null } | null
  aiact_risk_level: string | null
  aiact_review_pending: boolean | null
  aiact_obligations: string[] | null
  human_oversight_owner_id: string | null
  owner_profile_id: string | null
}

/**
 * Recorrido de cada sistema de la organización (B18a). Consultas por lotes para
 * la organización entera; con `systemIds`, solo esos. El cliente debe poder
 * leer la organización (sesión o service role filtrado). `overrides` calcula con
 * datos de la ficha que aún no se han guardado (C-30).
 */
export async function loadSystemStages(
  fluxion: FluxionClient,
  organizationId: string,
  systemIds?: readonly string[],
  overrides?: Readonly<Record<string, Record<string, unknown>>>,
): Promise<SystemStageRow[]> {
  const filtrar = <Q extends { in: (c: string, v: readonly string[]) => Q }>(q: Q, col: string): Q =>
    systemIds ? q.in(col, systemIds) : q

  const [sistemasR, obligacionesR, evaluacionesR, planesR, documentosR, evidenciasR, reclasificacionesR] = await Promise.all([
    filtrar(fluxion.from('ai_systems')
      .select('id, name, status, aiact_result, aiact_risk_level, aiact_review_pending, aiact_obligations, aiact_inputs, value_chain_roles, is_gpai, manages_critical_infra, processes_personal_data, human_oversight_owner_id, owner_profile_id, provider_eu_registry_number, provider_eu_registry_url')
      .eq('organization_id', organizationId), 'id'),
    filtrar(fluxion.from('system_obligations')
      .select('ai_system_id, status, obligation_code')
      .eq('organization_id', organizationId)
      .is('archived_at', null), 'ai_system_id'),
    filtrar(fluxion.from('fmea_evaluations')
      .select('id, system_id, state, version, next_review_at, evaluator_id')
      .eq('organization_id', organizationId), 'system_id'),
    filtrar(fluxion.from('treatment_plans')
      .select('id, system_id, evaluation_id, status, deadline')
      .eq('organization_id', organizationId), 'system_id'),
    filtrar(fluxion.from('documents')
      .select('id, ai_system_id, template_key, status, approved_at')
      .eq('organization_id', organizationId)
      .in('status', ['approved', 'superseded'])
      .not('approved_at', 'is', null), 'ai_system_id'),
    filtrar(fluxion.from('system_evidences')
      .select('ai_system_id, status, expires_at, tags, evidence_type_id')
      .eq('organization_id', organizationId), 'ai_system_id'),
    // Reclasificaciones propuestas y sin resolver (C-31).
    filtrar(fluxion.from('classification_events')
      .select('ai_system_id')
      .eq('organization_id', organizationId)
      .eq('status', 'pending_reconciliation'), 'ai_system_id'),
  ])

  const sistemas = ((sistemasR.data ?? []) as Sistema[]).map((s) => ({ ...s, ...overrides?.[s.id] }))
  const obligaciones = (obligacionesR.data ?? []) as Array<{ ai_system_id: string; status: string; obligation_code: string | null }>
  const evaluaciones = (evaluacionesR.data ?? []) as Array<{ id: string; system_id: string; state: string; version: number; next_review_at: string | null; evaluator_id: string | null }>
  const planes = (planesR.data ?? []) as Array<{ id: string; system_id: string; evaluation_id: string; status: string; deadline: string | null }>
  const documentos = (documentosR.data ?? []) as Array<{ id: string; ai_system_id: string; template_key: string }>
  const evidencias = (evidenciasR.data ?? []) as Array<{ ai_system_id: string | null; status: string; expires_at: string | null; tags: string[] | null; evidence_type_id: string | null }>

  const reclasificacionPendiente = new Set(((reclasificacionesR.data ?? []) as Array<{ ai_system_id: string }>).map((e) => e.ai_system_id))

  // Evaluación de referencia de cada sistema (B07) y su plan.
  const porSistema = <T,>(rows: T[], key: (r: T) => string | null) => {
    const m = new Map<string, T[]>()
    for (const r of rows) {
      const k = key(r)
      if (k) (m.get(k) ?? m.set(k, []).get(k)!).push(r)
    }
    return m
  }
  const evalPorSistema = porSistema(evaluaciones, (e) => e.system_id)
  const referencia = new Map<string, (typeof evaluaciones)[number]>()
  for (const [id, rows] of Array.from(evalPorSistema.entries())) {
    const ref = pickReferenceEvaluation(rows)
    if (ref) referencia.set(id, ref)
  }
  const planDe = new Map<string, (typeof planes)[number]>()
  for (const p of planes) {
    if (p.status === 'superseded') continue
    if (referencia.get(p.system_id)?.id === p.evaluation_id) planDe.set(p.system_id, p)
  }

  const evaluationIds = Array.from(referencia.values()).map((e) => e.id)
  const planIds = Array.from(planDe.values()).map((p) => p.id)
  const [itemsR, accionesR] = await Promise.all([
    evaluationIds.length
      ? fluxion.from('fmea_items').select('id, evaluation_id, status, s_actual').in('evaluation_id', evaluationIds)
      : { data: [] },
    planIds.length
      ? fluxion.from('treatment_actions').select('plan_id, fmea_item_id, option, status, review_due_date, owner_id').in('plan_id', planIds)
      : { data: [] },
  ])
  // Plan de despliegue (B18b): notificación de la FRIA y tipos del catálogo de
  // la documentación del proveedor.
  const friaIds = documentos.filter((d) => d.template_key === 'fria').map((d) => d.id)
  const [notificacionesR, tiposR] = await Promise.all([
    friaIds.length
      ? fluxion.from('document_notifications').select('document_id').in('document_id', friaIds)
      : { data: [] },
    createComplianceClient().from('evidence_types').select('id, code').in('code', [TIPO_INSTRUCCIONES, TIPO_DECLARACION]),
  ])
  // Supervisión humana documentada (B24): solo hace falta en los sistemas con plan de despliegue.
  const conPlan = sistemas
    .filter((s) => deploymentPlanApplies(s.aiact_result?.level ?? s.aiact_risk_level ?? null, applicabilityFacts(s).valueChainRoles))
    .map((s) => s.id)
  const supervision = await loadOversightStatus(fluxion, organizationId, conPlan)
  // B28: datos de entrada y vigilancia del funcionamiento (solo donde aplica el Art. 26).
  const operacion = await loadOperationStatuses(fluxion, organizationId, conPlan)
  // Disparadores de reevaluación abiertos (B21a) y lo aprobado que los resuelve.
  const disparadores = await loadOpenTriggers(fluxion, organizationId, systemIds)
  const hechosReevaluacion = await loadReevaluationFacts(fluxion, organizationId, Array.from(disparadores.keys()))
  const friaNotificada = new Set(((notificacionesR.data ?? []) as Array<{ document_id: string }>).map((n) => n.document_id))
  const tipoId = new Map(((tiposR.data ?? []) as Array<{ id: string; code: string }>).map((t) => [t.code, t.id]))

  const items = (itemsR.data ?? []) as Array<{ id: string; evaluation_id: string; status: string; s_actual: number | null }>
  const acciones = (accionesR.data ?? []) as Array<{ plan_id: string; fmea_item_id: string; option: string | null; status: string; review_due_date: string | null; owner_id: string | null }>

  const hoy = new Date().toISOString().slice(0, 10)
  const ahora = Date.now()
  const obligPorSistema = porSistema(obligaciones, (o) => o.ai_system_id)
  const docsPorSistema = porSistema(documentos, (d) => d.ai_system_id)
  const evidPorSistema = porSistema(evidencias, (e) => e.ai_system_id)
  const itemsPorEval = porSistema(items, (i) => i.evaluation_id)
  const accionesPorPlan = porSistema(acciones, (a) => a.plan_id)

  return sistemas.map((s) => {
    const level = s.aiact_result?.level ?? s.aiact_risk_level ?? null
    const obl = obligPorSistema.get(s.id) ?? []
    const evaluacion = referencia.get(s.id) ?? null
    const plan = planDe.get(s.id) ?? null
    const accionesPlan = plan ? accionesPorPlan.get(plan.id) ?? [] : []
    const conAccion = new Set(accionesPlan.filter((a) => a.status !== 'cancelled').map((a) => a.fmea_item_id))
    const aprobados = new Set((docsPorSistema.get(s.id) ?? []).map((d) => d.template_key))
    const evid = evidPorSistema.get(s.id) ?? []
    const mitigacionesAbiertas = accionesPlan.filter((a) => a.option === 'mitigar' && MITIGACION_ABIERTA.has(a.status))

    const facts = applicabilityFacts(s)
    const requiredDocuments: RequiredDocumentFact[] = DOCUMENTOS_ETAPA
      .filter((key) => documentApplicability(key, facts).mode === 'redactar')
      .map((key) => ({ key, label: TEMPLATE_META[key].label, approved: aprobados.has(key) }))

    // Documentación del proveedor válida: por su etiqueta o por su tipo del catálogo.
    const docProveedor = (tag: string, code: string) => evid.some((e) =>
      e.status === 'valid' && ((e.tags ?? []).includes(tag) || (e.evidence_type_id !== null && e.evidence_type_id === tipoId.get(code))))
    const providerInstructions = docProveedor('doc-proveedor-tipo-instrucciones', TIPO_INSTRUCCIONES)
    const providerDeclaration = docProveedor('doc-proveedor-tipo-declaracion', TIPO_DECLARACION)
    // Se ven en Documentar sin bloquear (decisión del responsable, 2026-12-29).
    const optionalDocuments: OptionalDocumentFact[] = [
      ...(['dpia', 'model_card'] as const)
        .filter((key) => documentApplicability(key, facts).mode === 'redactar')
        .map((key) => ({ key, templateKey: key, label: TEMPLATE_META[key].label, done: aprobados.has(key) })),
      ...(documentApplicability('annex_iv', facts).mode === 'proveedor' ? [
        { key: 'instrucciones', templateKey: 'annex_iv', label: 'Instrucciones de uso del proveedor', done: providerInstructions },
        { key: 'declaracion', templateKey: 'annex_iv', label: 'Declaración UE de conformidad del proveedor', done: providerDeclaration },
      ] : []),
    ]

    const stage = systemStage({
      systemId: s.id,
      status: s.status,
      scope: (s.aiact_result?.scope ?? null) as Parameters<typeof systemStage>[0]['scope'],
      level,
      reviewPending: s.aiact_review_pending === true || reclasificacionPendiente.has(s.id),
      // Sin filas guardadas, las obligaciones del motor están todas por aceptar.
      suggestedObligations: summarizeObligations(obligationStatuses(obl, s.aiact_obligations)).suggested,
      openObligations: obl.filter((o) => ['pending', 'in_progress', 'blocked'].includes(o.status)).length,
      evaluationApproved: evaluacion?.state === 'approved',
      planApproved: plan ? PLAN_APROBADO.has(plan.status) : false,
      evaluation: evaluacion ? { id: evaluacion.id, state: evaluacion.state } : null,
      planStatus: plan?.status ?? null,
      aisiaApproved: aprobados.has('aisia'),
      requiredDocuments,
      optionalDocuments,
      oversightDesignated: Boolean(s.human_oversight_owner_id),
      openActions: mitigacionesAbiertas.length,
      untreatedSevereModes: evaluacion
        ? (itemsPorEval.get(evaluacion.id) ?? []).filter((i) => i.status === 'evaluated' && (i.s_actual ?? 0) >= 9 && !conAccion.has(i.id)).length
        : 0,
      expiredEvidences: evid.filter((e) => e.status === 'expired' || (e.status === 'valid' && e.expires_at !== null && Date.parse(e.expires_at) < ahora)).length,
      hasEvidences: evid.length > 0,
      overdueReviews:
        (evaluacion?.state === 'approved' && evaluacion.next_review_at && evaluacion.next_review_at.slice(0, 10) < hoy ? 1 : 0)
        + accionesPlan.filter((a) => getReviewStatus({ ...a, option: a.option as TreatmentOption | null }) === 'overdue_review').length,
      planDeadlineOverdue: Boolean(plan && !PLAN_TERMINADO.has(plan.status) && plan.deadline && plan.deadline < hoy),
      pendingReevaluations: hechosReevaluacion.has(s.id)
        ? pendingReevaluations(disparadores.get(s.id) ?? [], hechosReevaluacion.get(s.id)!)
        : 0,
      overdueOperationChecks: operacion.has(s.id)
        ? Number(operacion.get(s.id)!.inputData.overdue) + Number(operacion.get(s.id)!.monitoring.overdue)
        : undefined,
      operationChecksComplete: operacion.has(s.id)
        ? operacion.get(s.id)!.inputData.complete && operacion.get(s.id)!.monitoring.complete
        : undefined,
    })

    const obligacion = (code: string): DeploymentObligation => {
      const fila = obl.find((o) => o.obligation_code === code && o.status !== 'excluded')
      if (!fila) return null
      return fila.status === 'resolved' ? 'resolved' : 'open'
    }
    const friaAplica = documentApplicability('fria', facts).mode === 'redactar'
    const registroExigido = providerRegistrationRequired(facts)
    // Cuenta el número o la URL del registro (2026-10-28) o la documentación de tipo registro válida.
    const registroProveedor = Boolean(String(s.provider_eu_registry_number ?? '').trim() || String(s.provider_eu_registry_url ?? '').trim())
      || evid.some((e) => e.status === 'valid' && (e.tags ?? []).includes('doc-proveedor-tipo-registro'))
    const friaDocs = (docsPorSistema.get(s.id) ?? []).filter((d) => d.template_key === 'fria')
    const deployment = deploymentPlan({
      systemId: s.id,
      level,
      valueChainRoles: facts.valueChainRoles,
      providerInstructions,
      providerDeclaration,
      providerRegistration: registroExigido ? { registered: registroProveedor, publicBody: facts.publicBody === true } : null,
      oversightDocumented: supervision.get(s.id)?.documented ?? false,
      fria: friaAplica ? { approved: friaDocs.length > 0, notified: friaDocs.some((d) => friaNotificada.has(d.id)) } : null,
      inputData: obligacion('AI-ACT-ART26-4'),
      monitoring: obligacion('AI-ACT-ART26-5'),
      workersInformed: obligacion('AI-ACT-ART26-7'),
      affectedInformed: obligacion('AI-ACT-ART26-11'),
    })

    return {
      id: s.id, name: s.name, status: s.status, level, stage, deployment,
      assignees: {
        ownerProfileId: s.owner_profile_id ?? null,
        evaluatorUserId: evaluacion?.state === 'draft' ? evaluacion.evaluator_id ?? null : null,
        actionOwnerUserIds: mitigacionesAbiertas.map((a) => a.owner_id ?? null),
      },
    }
  })
}
