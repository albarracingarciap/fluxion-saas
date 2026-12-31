import 'server-only'

import { linkEvidenceToClause } from '@/lib/iso/clause-evidence'
import { POLICY_CONTROLS, type PolicyFact } from '@/lib/soa/proposals'
import { reviewDueOn } from './org-documents'
import type { FrozenDocumentData, ScopeDocumentFact } from './org-scope'
import { qualityComplete, systemChangeText, SYSTEM_DOC_KEY, type SystemDocumentFact } from './org-system'
import { loadSystemDocumentData } from './org-system-server'
import { ORG_TEMPLATE_META, isOrgTemplateKey, type OrgTemplateKey } from './templates'

/**
 * Qué acredita un documento de la organización aprobado (C-05): su PDF es la
 * evidencia de su cláusula y, en la Política de IA, de los controles A.2.2 a
 * A.2.4 de la Declaración, que se proponen y acepta una persona.
 */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type FluxionClient = any

/** Documento de la organización aprobado con su PDF como evidencia válida; null si falta algo. */
async function loadOrgDocumentFact(
  client: FluxionClient, organizationId: string, key: OrgTemplateKey,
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

export async function loadPolicyFact(client: FluxionClient, organizationId: string): Promise<PolicyFact | null> {
  const hecho = await loadOrgDocumentFact(client, organizationId, 'ai_policy')
  if (!hecho) return null
  const { version, approvedAt, reviewDue, evidenceId } = hecho
  return { version, approvedAt, reviewDue, evidenceId }
}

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

type OrgDocument = { id: string; organization_id: string; template_key: string; version: number | null }

/**
 * Retira los PDF aprobados del documento que ya no están vigentes: los de las
 * versiones anteriores y, con `keepEvidenceId`, los demás de la misma versión.
 * Se conservan como «Sustituida». Con el rol de servicio.
 */
export async function supersedeOrgDocumentEvidence(
  admin: FluxionClient, doc: OrgDocument, keepEvidenceId?: string,
): Promise<{ error: string | null }> {
  const { data: versiones, error: e1 } = await admin.from('documents').select('id')
    .eq('organization_id', doc.organization_id).eq('template_key', doc.template_key).is('ai_system_id', null)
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
  if (doc.template_key === 'ai_policy') await syncPolicySoaEvidence(admin, doc.organization_id)
}

/**
 * Los controles A.2.2 a A.2.4 que citan un PDF sustituido pasan a citar el
 * vigente. Solo con la Declaración en borrador; si no, al abrir su revisión,
 * como la AISIA (`syncAisiaSoaControls`). No cambia el estado del control.
 */
export async function syncPolicySoaEvidence(admin: FluxionClient, organizationId: string): Promise<void> {
  const { data: meta, error } = await admin.from('organization_soa_metadata')
    .select('lifecycle_status').eq('organization_id', organizationId).maybeSingle()
  if (error || ((meta?.lifecycle_status as string | null) ?? 'draft') !== 'draft') return

  const { data: controles } = await admin.from('organization_soa_controls')
    .select('id, validation_evidence_id').eq('organization_id', organizationId)
    .in('control_code', [...POLICY_CONTROLS]).not('validation_evidence_id', 'is', null)
  const filas = (controles ?? []) as Array<{ id: string; validation_evidence_id: string }>
  if (filas.length === 0) return

  const [{ data: sustituidas }, politica] = await Promise.all([
    admin.from('system_evidences').select('id').eq('organization_id', organizationId).eq('status', 'superseded')
      .in('id', filas.map((f) => f.validation_evidence_id)),
    loadPolicyFact(admin, organizationId),
  ])
  const viejas = new Set(((sustituidas ?? []) as Array<{ id: string }>).map((e) => e.id))
  const ids = filas.filter((f) => viejas.has(f.validation_evidence_id)).map((f) => f.id)
  if (!politica || ids.length === 0) return
  const { error: updErr } = await admin.from('organization_soa_controls')
    .update({ validation_evidence_id: politica.evidenceId }).eq('organization_id', organizationId).in('id', ids)
  if (updErr) console.error('[org-policy] evidencia de los controles A.2:', updErr)
}
