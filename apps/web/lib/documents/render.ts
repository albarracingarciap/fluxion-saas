import 'server-only'

import { resolveEvidenceCatalogTypeId } from '@/lib/evidences/catalog-type-server'
import { openEvidenceReview } from '@/lib/approvals/open'
import { createHash, randomUUID } from 'node:crypto'

import { createFluxionClient, createAdminFluxionClient } from '@/lib/supabase/fluxion'
import { BUCKET_DOCUMENTS, objectKey, putObject, s3Configured } from '@/lib/storage/objects'
import { composeDocument } from './compose'
import { buildDocumentHtml, buildFooterHtml } from './render-html'
import { reviewDueOn } from './org-documents'
import { registerOrgDocumentEvidence } from './org-policy'
import { isOrgTemplateKey, templateMeta } from './templates'

/**
 * Generación del entregable.
 *
 * Cuatro pasos y ninguno opcional: componer el estado, congelarlo en un
 * snapshot, convertirlo en PDF y registrarlo como evidencia con caducidad.
 *
 * El orden importa. El snapshot se guarda ANTES del PDF para que, si el
 * renderizador falla, quede rastro de qué se intentó generar; y la evidencia se
 * crea DESPUÉS del objeto, para no registrar un fichero que no llegó a existir.
 */

const RENDER_TIMEOUT_MS = 60_000

export type RenderResult =
  | { renderId: string; gaps: number; evidenceId: string | null; error?: never }
  | { renderId?: never; gaps?: never; evidenceId?: never; error: string }

/** HTML autocontenido → PDF con el renderizador. También lo usan los hitos (B19). */
export async function renderPdf(html: string, footerHtml: string): Promise<Buffer> {
  const url = process.env.RENDERER_URL
  const secret = process.env.RENDERER_SECRET

  if (!url || !secret) {
    throw new Error('El servicio de renderizado no está configurado (RENDERER_URL / RENDERER_SECRET).')
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), RENDER_TIMEOUT_MS)

  try {
    const res = await fetch(`${url.replace(/\/$/, '')}/render/v1/pdf`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${secret}` },
      body: JSON.stringify({ html, footer_html: footerHtml }),
      signal: controller.signal,
      cache: 'no-store',
    })

    if (!res.ok) {
      const detalle = await res.text().catch(() => '')
      throw new Error(`el renderizador respondió ${res.status}: ${detalle.slice(0, 200)}`)
    }

    return Buffer.from(await res.arrayBuffer())
  } finally {
    clearTimeout(timer)
  }
}

export async function generateRender(input: {
  documentId: string
  profileId: string
  /** auth.users.id de quien genera: responsable de la evidencia que se crea. */
  userId: string | null
  profileName: string
  /** Responsable de la evidencia si no es quien genera (C-05: quien envió la política a aprobación). */
  ownerUserId?: string | null
}): Promise<RenderResult> {
  if (!s3Configured()) {
    return { error: 'El almacenamiento de documentos no está configurado.' }
  }

  const composed = await composeDocument(input.documentId)
  if (!composed) return { error: 'No se pudo componer el expediente.' }

  const fluxion = createFluxionClient()
  const admin = createAdminFluxionClient()

  const { data: doc } = await fluxion
    .from('documents')
    .select('id, organization_id, ai_system_id, template_key, template_version, series_id')
    .eq('id', input.documentId)
    .maybeSingle()

  if (!doc) return { error: 'Expediente no encontrado.' }

  const { data: org } = await fluxion
    .from('organizations')
    .select('name')
    .eq('id', doc.organization_id)
    .maybeSingle()

  const { data: template } = await fluxion
    .from('document_templates')
    .select('validity_months')
    .eq('key', doc.template_key)
    .eq('version', doc.template_version)
    .maybeSingle()

  const generatedAt = new Date()
  const meta = templateMeta(doc.template_key)

  // El identificador se genera aquí y no lo pone la base de datos, porque tiene
  // que ir impreso dentro del documento: es lo que permite casar un PDF suelto
  // con la fila que guarda la huella del fichero.
  const renderId = randomUUID()

  // Hash de los datos, no del fichero. El del fichero no puede ir dentro del
  // fichero, así que este es el que el documento puede declarar de sí mismo.
  const payload = JSON.stringify(composed)
  const contentChecksum = createHash('sha256').update(payload).digest('hex')

  // 1 · Congelar el estado. Es lo que da sentido a la huella del PDF: sin esto,
  // dentro de un año nadie podría decir con qué datos se generó.
  const { data: snapshot, error: snapshotError } = await admin
    .from('system_report_snapshots')
    .insert({
      ai_system_id: doc.ai_system_id,
      organization_id: doc.organization_id,
      report_type: doc.template_key,
      title: composed.document.title,
      payload: composed as unknown as Record<string, unknown>,
      // La columna apunta a auth.users, no a profiles.
      generated_by: input.userId,
    })
    .select('id')
    .single()
  if (snapshotError) console.error('generateRender · estado congelado:', snapshotError)

  // 2 · PDF
  let pdf: Buffer
  try {
    const html = buildDocumentHtml(composed, {
      organizationName: org?.name ?? '—',
      generatedBy: input.profileName,
      generatedAt,
      renderId,
      contentChecksum,
    })
    pdf = await renderPdf(html, buildFooterHtml(composed, renderId))
  } catch (e) {
    console.error('generateRender · renderizado:', e)
    return { error: e instanceof Error ? e.message : 'No se pudo generar el PDF.' }
  }

  // 3 · Objeto en MinIO. El bucket fluxion-documents tiene retención GOVERNANCE
  // a 10 años (art. 18): una vez escrito, la aplicación no puede borrarlo.
  const stamp = generatedAt.toISOString().slice(0, 10)
  const key = objectKey({
    organizationId: doc.organization_id,
    scope: 'documents',
    entityId: doc.id,
    filename: `${meta.slug}-${stamp}.pdf`,
  })

  let stored: { checksum: string; size: number }
  try {
    stored = await putObject({
      bucket: BUCKET_DOCUMENTS,
      key,
      body: pdf,
      contentType: 'application/pdf',
    })
  } catch (e) {
    console.error('generateRender · almacenamiento:', e)
    return { error: 'El PDF se generó pero no se pudo guardar.' }
  }

  // 4 · Evidencia con caducidad, para que el cron existente avise cuando el
  // expediente envejezca. Sin esto, la documentación regulatoria se pudre en
  // silencio, que es como está la de casi todo el mundo.
  const validity = template?.validity_months ?? 12
  const expires = new Date(generatedAt)
  expires.setMonth(expires.getMonth() + validity)

  // La evidencia solo nace válida si el expediente está aprobado: el PDF de un
  // borrador no prueba nada hasta que alguien lo revise (B09, E16). Quien la
  // genera queda como responsable, así que no puede aprobarla él (B10).
  const aprobado = composed.document.status === 'approved'
  // En los documentos de la organización la revisión se cuenta desde la aprobación, no desde el PDF (C-05).
  const deOrganizacion = !doc.ai_system_id && isOrgTemplateKey(doc.template_key)
  const caduca = deOrganizacion && aprobado && composed.document.approved_at
    ? reviewDueOn(composed.document.approved_at, validity)
    : expires.toISOString().slice(0, 10)

  const { data: evidence, error: evidenceErr } = await admin
    .from('system_evidences')
    .insert({
      organization_id: doc.organization_id,
      ai_system_id: doc.ai_system_id,
      scope: doc.ai_system_id ? 'system' : 'organization',
      title: `${composed.document.title} · ${stamp}`,
      description: `${doc.ai_system_id ? 'Expediente ' : ''}${meta.label} (versión ${composed.document.version}, ${aprobado ? 'aprobado' : 'sin aprobar'}) generado desde CompaaS IA. Cobertura: ${Math.round(composed.completeness * 100)} % de los apartados obligatorios.`,
      evidence_type: 'regulatory_document',
      status: aprobado ? 'valid' : 'pending_review',
      storage_path: key,
      storage_backend: 's3',
      storage_bucket: BUCKET_DOCUMENTS,
      checksum_sha256: stored.checksum,
      mime_type: 'application/pdf',
      file_size_bytes: stored.size,
      owner_user_id: input.ownerUserId ?? input.userId,
      issued_at: stamp,
      expires_at: caduca,
      tags: [meta.slug, 'generado'],
      // Tipo del catálogo según la plantilla (B17e1).
      evidence_type_id: await resolveEvidenceCatalogTypeId({ chosenId: undefined, freeType: 'regulatory_document', tags: [meta.slug] }),
    })
    .select('id')
    .single()

  if (evidenceErr) console.error('generateRender · evidencia:', evidenceErr)

  // Sin aprobar, la evidencia se revisa en Flujos de aprobación (B11g).
  if (evidence && !aprobado && input.userId) {
    await openEvidenceReview({ organizationId: doc.organization_id, evidenceId: evidence.id, ownerUserId: input.userId })
  }

  const { data: render, error: renderErr } = await admin
    .from('document_renders')
    .insert({
      id: renderId,
      organization_id: doc.organization_id,
      document_id: doc.id,
      format: 'pdf',
      template_key: doc.template_key,
      template_version: doc.template_version,
      snapshot_id: snapshot?.id ?? null,
      storage_backend: 's3',
      storage_bucket: BUCKET_DOCUMENTS,
      storage_path: key,
      checksum_sha256: stored.checksum,
      content_sha256: contentChecksum,
      byte_size: stored.size,
      gaps: composed.gaps,
      document_status: composed.document.status,
      evidence_id: evidence?.id ?? null,
      rendered_by: input.profileId,
    })
    .select('id')
    .single()

  if (renderErr || !render) {
    console.error('generateRender · registro:', renderErr)
    return { error: 'El PDF se guardó pero no se pudo registrar el render.' }
  }

  // C-05: el PDF de la versión vigente acredita su cláusula y sustituye a los anteriores.
  if (deOrganizacion && aprobado && evidence) {
    await registerOrgDocumentEvidence(admin, { id: doc.id, organization_id: doc.organization_id, template_key: doc.template_key, version: composed.document.version, series_id: doc.series_id }, evidence.id)
  }

  return { renderId: render.id, gaps: composed.gaps.length, evidenceId: evidence?.id ?? null }
}
