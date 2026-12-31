import 'server-only'

import { linkEvidenceToClause } from '@/lib/iso/clause-evidence'
import { PROCEDURE_CONTROLS, POLICY_CONTROLS, isProcedureControl, type PolicyFact, type ProcedureControl } from '@/lib/soa/proposals'
import { reviewDueOn } from './org-documents'
import type { FrozenDocumentData, ScopeDocumentFact } from './org-scope'
import { qualityComplete, systemChangeText, SYSTEM_DOC_KEY, type SystemDocumentFact } from './org-system'
import { loadSystemDocumentData } from './org-system-server'
import { ORG_TEMPLATE_META, isOrgTemplateKey, type OrgTemplateKey } from './templates'

/**
 * Qué acredita un documento de la organización aprobado (C-05): su PDF es la
 * evidencia de su cláusula y, en la Política de IA, de los controles A.2.2 a
 * A.2.4 de la Declaración, que se proponen y acepta una persona. Los
 * procedimientos de desarrollo y de uso, de A.6.1.3 y A.9.2 (C-25).
 */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type FluxionClient = any

/** Documento de la organización aprobado con su PDF como evidencia válida; null si falta algo. De `procedure` puede haber varios: no se pide aquí. */
async function loadOrgDocumentFact(
  client: FluxionClient, organizationId: string, key: Exclude<OrgTemplateKey, 'procedure'>,
): Promise<(PolicyFact & { frozen: FrozenDocumentData | null; content: Record<string, { text?: string }> }) | null> {
  const { data: doc } = await client
    .from('documents')
    .select('id, version, approved_at, template_version, frozen_data, content')
    .eq('organization_id', organizationId)
    .eq('template_key', key)
    .eq('status', 'approved')
    .is('ai_system_id', null)
    .maybeSingle()
  if (!doc?.approved_at) return null

  const [{ data: plantilla }, { data: renders }] = await Promise.all([
    client.from('document_templates').select('validity_months')
      .eq('key', key).eq('version', doc.template_version).limit(1).maybeSingle(),
    client.from('document_renders').select('evidence_id')
      .eq('organization_id', organizationId).eq('document_id', doc.id).eq('document_status', 'approved').not('evidence_id', 'is', null),
  ])
  const ids = ((renders ?? []) as Array<{ evidence_id: string }>).map((r) => r.evidence_id)
  if (ids.length === 0) return null
  const { data: evidencia } = await client.from('system_evidences').select('id')
    .eq('organization_id', organizationId).eq('status', 'valid').in('id', ids).limit(1).maybeSingle()
  if (!evidencia) return null

  const meses = plantilla?.validity_months as number | null | undefined
  return {
    version: doc.version ?? 1,
    approvedAt: doc.approved_at,
    reviewDue: meses ? reviewDueOn(doc.approved_at, meses) : null,
    evidenceId: evidencia.id,
    frozen: (doc.frozen_data as FrozenDocumentData | null) ?? null,
    content: (doc.content as Record<string, { text?: string }> | null) ?? {},
  }
}

async function hechoDe(client: FluxionClient, organizationId: string, key: Exclude<OrgTemplateKey, 'procedure'>): Promise<PolicyFact | null> {
  const hecho = await loadOrgDocumentFact(client, organizationId, key)
  if (!hecho) return null
  const { version, approvedAt, reviewDue, evidenceId } = hecho
  return { version, approvedAt, reviewDue, evidenceId }
}

export const loadPolicyFact = (client: FluxionClient, organizationId: string) => hechoDe(client, organizationId, 'ai_policy')

/** Procedimiento vigente que acredita el control A.6.1.3 o A.9.2 (C-25). */
export const loadProcedureFact = (client: FluxionClient, organizationId: string, code: ProcedureControl) =>
  hechoDe(client, organizationId, PROCEDURE_CONTROLS[code].key)

/** Documento de alcance vigente y los sistemas con los que se aprobó (C-07). */
export async function loadScopeDocumentFact(client: FluxionClient, organizationId: string): Promise<ScopeDocumentFact | null> {
  const hecho = await loadOrgDocumentFact(client, organizationId, 'aims_scope')
  return hecho?.frozen ? { version: hecho.version, approvedAt: hecho.approvedAt, reviewDue: hecho.reviewDue, systems: hecho.frozen.systems } : null
}

/** Descripción del sistema de gestión vigente y qué ha cambiado desde que se envió (C-09). */
export async function loadSystemDocumentFact(client: FluxionClient, organizationId: string): Promise<SystemDocumentFact | null> {
  const hecho = await loadOrgDocumentFact(client, organizationId, SYSTEM_DOC_KEY)
  if (!hecho?.frozen) return null
  const ahora = await loadSystemDocumentData(client, organizationId)
  return {
    version: hecho.version, approvedAt: hecho.approvedAt, reviewDue: hecho.reviewDue,
    changes: ahora && systemChangeText(hecho.frozen, ahora),
  }
}

/** Sistema de gestión de la calidad del proveedor (AI Act, Art. 17): la descripción vigente, si cubre todos sus aspectos (C-09). */
export async function loadQualitySystemFact(client: FluxionClient, organizationId: string): Promise<{ version: number; approvedAt: string } | null> {
  const hecho = await loadOrgDocumentFact(client, organizationId, SYSTEM_DOC_KEY)
  const hoy = new Date().toISOString().slice(0, 10)
  if (!hecho || !qualityComplete(hecho.content) || (hecho.reviewDue !== null && hecho.reviewDue < hoy)) return null
  return { version: hecho.version, approvedAt: hecho.approvedAt }
}

type OrgDocument = { id: string; organization_id: string; template_key: string; version: number | null; series_id: string | null }

/**
 * Retira los PDF aprobados del documento que ya no están vigentes: los de las
 * versiones anteriores y, con `keepEvidenceId`, los demás de la misma versión.
 * Se conservan como «Sustituida». Con el rol de servicio.
 */
export async function supersedeOrgDocumentEvidence(
  admin: FluxionClient, doc: OrgDocument, keepEvidenceId?: string,
): Promise<{ error: string | null }> {
  const delTipo = admin.from('documents').select('id')
    .eq('organization_id', doc.organization_id).eq('template_key', doc.template_key).is('ai_system_id', null)
  // Un procedimiento no retira los PDF de los demás (C-25).
  const { data: versiones, error: e1 } = await (doc.series_id ? delTipo.eq('series_id', doc.series_id) : delTipo)
  const documentos = ((versiones ?? []) as Array<{ id: string }>).map((v) => v.id)
    .filter((id) => keepEvidenceId || id !== doc.id)
  if (e1 || documentos.length === 0) return { error: e1?.message ?? null }

  const { data: renders, error: e2 } = await admin.from('document_renders').select('evidence_id')
    .eq('organization_id', doc.organization_id).in('document_id', documentos)
    .eq('document_status', 'approved').not('evidence_id', 'is', null)
  const evidencias = ((renders ?? []) as Array<{ evidence_id: string }>).map((r) => r.evidence_id).filter((id) => id !== keepEvidenceId)
  if (e2 || evidencias.length === 0) return { error: e2?.message ?? null }

  const { data: retiradas, error: e3 } = await admin.from('system_evidences')
    .update({
      status: 'superseded',
      validation_notes: `Sustituida por el PDF de la versión ${doc.version ?? 1}.`,
      updated_at: new Date().toISOString(),
    })
    .eq('organization_id', doc.organization_id).in('id', evidencias).in('status', ['valid', 'expired'])
    .select('id')
  const ids = ((retiradas ?? []) as Array<{ id: string }>).map((r) => r.id)
  if (e3 || ids.length === 0) return { error: e3?.message ?? null }

  // Ya no hay que renovarlas ni acreditan la cláusula.
  const [avisos, vinculos] = await Promise.all([
    admin.from('evidence_expiry_alerts').delete().in('evidence_id', ids),
    admin.from('organization_obligation_evidences').delete().eq('organization_id', doc.organization_id).in('evidence_id', ids),
  ])
  return { error: avisos.error?.message ?? vinculos.error?.message ?? null }
}

/** El PDF de la versión aprobada pasa a ser la evidencia vigente del documento. */
export async function registerOrgDocumentEvidence(admin: FluxionClient, doc: OrgDocument, evidenceId: string): Promise<void> {
  if (!isOrgTemplateKey(doc.template_key)) return
  const { error } = await supersedeOrgDocumentEvidence(admin, doc, evidenceId)
  if (error) console.error('[org-policy] no se pudieron retirar los PDF anteriores:', error)
  await linkEvidenceToClause(admin, doc.organization_id, evidenceId, ORG_TEMPLATE_META[doc.template_key].clause)
  await syncOrgDocumentSoaEvidence(admin, doc.organization_id)
}

/**
 * Los controles que acredita un documento de la organización (A.2.2 a A.2.4,
 * A.6.1.3 y A.9.2) y citan un PDF sustituido pasan a citar el vigente. Solo con la Declaración en borrador; si no, al abrir su revisión,
 * como la AISIA (`syncAisiaSoaControls`). No cambia el estado del control.
 */
export async function syncOrgDocumentSoaEvidence(admin: FluxionClient, organizationId: string): Promise<void> {
  const { data: meta, error } = await admin.from('organization_soa_metadata')
    .select('lifecycle_status').eq('organization_id', organizationId).maybeSingle()
  if (error || ((meta?.lifecycle_status as string | null) ?? 'draft') !== 'draft') return

  const { data: controles } = await admin.from('organization_soa_controls')
    .select('id, control_code, validation_evidence_id').eq('organization_id', organizationId)
    .in('control_code', [...POLICY_CONTROLS, ...Object.keys(PROCEDURE_CONTROLS)]).not('validation_evidence_id', 'is', null)
  const filas = (controles ?? []) as Array<{ id: string; control_code: string; validation_evidence_id: string }>
  if (filas.length === 0) return

  const { data: sustituidas } = await admin.from('system_evidences').select('id')
    .eq('organization_id', organizationId).eq('status', 'superseded').in('id', filas.map((f) => f.validation_evidence_id))
  const viejas = new Set(((sustituidas ?? []) as Array<{ id: string }>).map((e) => e.id))
  const pendientes = filas.filter((f) => viejas.has(f.validation_evidence_id))
  if (pendientes.length === 0) return

  // Los tres de la política comparten documento: se lee una vez.
  const politica = pendientes.some((f) => !isProcedureControl(f.control_code)) ? await loadPolicyFact(admin, organizationId) : null
  await Promise.all(pendientes.map(async (f) => {
    const hecho = isProcedureControl(f.control_code) ? await loadProcedureFact(admin, organizationId, f.control_code) : politica
    if (!hecho) return
    const { error: updErr } = await admin.from('organization_soa_controls')
      .update({ validation_evidence_id: hecho.evidenceId }).eq('organization_id', organizationId).eq('id', f.id)
    if (updErr) console.error(`[org-policy] evidencia del control ${f.control_code}:`, updErr)
  }))
}
