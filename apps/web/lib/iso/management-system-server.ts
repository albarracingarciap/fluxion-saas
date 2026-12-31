import 'server-only'

import { loadPolicyFact, loadScopeDocumentFact, loadSystemDocumentFact } from '@/lib/documents/org-policy'
import { scopeChange, systemsInScope } from '@/lib/documents/org-scope'
import { hasAnyRole } from '@/lib/auth/roles'
import { hasValidLiteracy } from '@/lib/governance/oversight'
import { loadTrainings } from '@/lib/governance/oversight-server'

import { contextFacts } from './context'
import { loadContextRegistry } from './context-server'
import { AISIA_VALID_MONTHS, sumarMeses, type SgaiFacts } from './management-system'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type FluxionClient = any

/** Los mismos estados que en el recorrido de cada sistema (`evaluation-status/load.ts`). */
const PLAN_APROBADO = ['approved', 'in_progress', 'closed']
const MITIGACION_ABIERTA = ['pending', 'in_progress', 'evidence_pending']

/**
 * Datos de la aplicación que acreditan cláusulas del sistema de gestión
 * (B20a). El alcance es el de la Declaración de Aplicabilidad (etiquetas de
 * alcance; sin etiquetas, todos), sin los sistemas retirados.
 */
export async function loadSgaiFacts(fluxion: FluxionClient, organizationId: string): Promise<SgaiFacts> {
  const [{ data: meta }, { data: sistemas }, { data: miembros }, trainings, { data: revisiones }, { data: politica }, policy, contexto, documento, systemDocument] = await Promise.all([
    fluxion.from('organization_soa_metadata').select('scope_system_tags, lifecycle_status').eq('organization_id', organizationId).maybeSingle(),
    fluxion.from('ai_systems').select('id, name, tags, status').eq('organization_id', organizationId),
    fluxion.from('profiles').select('id, is_active, full_name, display_name, role, roles').eq('organization_id', organizationId),
    loadTrainings(fluxion, organizationId),
    fluxion.from('committee_sessions').select('ended_at, scheduled_at')
      .eq('organization_id', organizationId).eq('session_type', 'management_review').eq('status', 'completed'),
    fluxion.from('organization_soa_controls').select('is_applicable, status')
      .eq('organization_id', organizationId).eq('control_code', 'A.2.2').maybeSingle(),
    loadPolicyFact(fluxion, organizationId),
    loadContextRegistry(fluxion, organizationId),
    loadScopeDocumentFact(fluxion, organizationId),
    loadSystemDocumentFact(fluxion, organizationId),
  ])
  const etiquetas: string[] = (meta?.scope_system_tags as string[] | null) ?? []
  const dentro = systemsInScope((sistemas ?? []) as Array<{ id: string; name: string; tags: string[] | null; status: string | null }>, etiquetas)
  const alcance = dentro.map((s) => s.id)

  const [{ data: evaluaciones }, { data: aisias }, { data: planes }] = alcance.length
    ? await Promise.all([
        fluxion.from('fmea_evaluations').select('system_id').eq('organization_id', organizationId).eq('state', 'approved').in('system_id', alcance),
        fluxion.from('documents').select('ai_system_id, approved_at').eq('organization_id', organizationId).eq('template_key', 'aisia').eq('status', 'approved').in('ai_system_id', alcance),
        fluxion.from('treatment_plans').select('id, system_id').eq('organization_id', organizationId).in('status', PLAN_APROBADO).in('system_id', alcance),
      ])
    : [{ data: [] }, { data: [] }, { data: [] }]
  const filasPlan = (planes ?? []) as Array<{ id: string; system_id: string }>
  const { data: abiertas } = filasPlan.length
    ? await fluxion.from('treatment_actions').select('plan_id').eq('option', 'mitigar').in('status', MITIGACION_ABIERTA).in('plan_id', filasPlan.map((p) => p.id))
    : { data: [] }
  const conAbiertas = new Set(((abiertas ?? []) as Array<{ plan_id: string }>).map((a) => a.plan_id))
  const sistemasConAbiertas = new Set(filasPlan.filter((p) => conAbiertas.has(p.id)).map((p) => p.system_id))
  const conPlan = new Set(filasPlan.map((p) => p.system_id))
  const ahora = new Date().toISOString()

  const activos = ((miembros ?? []) as Array<{ id: string; is_active: boolean | null; full_name: string | null; display_name: string | null; role: string | null; roles: string[] | null }>).filter((m) => m.is_active !== false)
  const hoy = new Date().toISOString().slice(0, 10)
  const fechas = ((revisiones ?? []) as Array<{ ended_at: string | null; scheduled_at: string }>)
    .map((r) => r.ended_at ?? r.scheduled_at).sort()

  return {
    inScopeSystems: alcance.length,
    riskEvaluationApproved: new Set(((evaluaciones ?? []) as Array<{ system_id: string }>).map((e) => e.system_id)).size,
    aisiaApproved: new Set(((aisias ?? []) as Array<{ ai_system_id: string }>).map((d) => d.ai_system_id)).size,
    aisiaCurrent: new Set(((aisias ?? []) as Array<{ ai_system_id: string; approved_at: string | null }>)
      .filter((d) => d.approved_at && sumarMeses(d.approved_at, AISIA_VALID_MONTHS) >= ahora).map((d) => d.ai_system_id)).size,
    scopeDocument: documento && {
      version: documento.version, approvedAt: documento.approvedAt, reviewDue: documento.reviewDue,
      sameSystems: scopeChange(documento.systems, dentro) === null,
    },
    systemDocument,
    soaApproved: meta?.lifecycle_status === 'approved',
    planApproved: conPlan.size,
    planApplied: Array.from(conPlan).filter((s) => !sistemasConAbiertas.has(s)).length,
    activeMembers: activos.length,
    literacyMembers: activos.filter((m) => hasValidLiteracy(trainings.get(m.id) ?? [], hoy)).length,
    lastManagementReviewAt: fechas.length ? fechas[fechas.length - 1] : null,
    policyControlImplemented: politica?.is_applicable === true && politica.status === 'implemented',
    policy,
    context: contexto && contextFacts(contexto, hoy),
    sgaiManagers: activos.filter((m) => hasAnyRole(m, ['sgai_manager'])).map((m) => m.display_name || m.full_name || 'Usuario'),
  }
}
