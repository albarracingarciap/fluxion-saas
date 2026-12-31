import 'server-only'

import {
  cancelLiveApprovalRequest,
  hasApprovalPolicy,
  openApprovalRequest,
} from '@/lib/approvals/open'
import type { createFluxionClient } from '@/lib/supabase/fluxion'

import { composeDocument } from './compose'
import { DOCUMENT_TRANSITIONS, documentAuthors, type DocumentAction } from './lifecycle-rules'
import { DOCUMENT_STATUS_LABELS, templateMeta } from './templates'

/**
 * Operaciones comunes de los documentos con plantilla: los expedientes de un
 * sistema y los documentos de la organización (C-04). Se llaman con el cliente
 * del usuario, así que las reglas de acceso de la tabla se aplican siempre.
 */

type FluxionClient = ReturnType<typeof createFluxionClient>

/**
 * Mensaje de un error de la base de datos. Las reglas del ciclo
 * (`trg_document_lifecycle_rules`) ya devuelven el texto para el usuario.
 */
export function dbError(error: { message: string; code?: string }, fallback: string): string {
  if (error.code === '23514' || error.code === '42501' || error.code === 'P0001') return error.message
  return fallback
}

export async function saveSection(
  fluxion: FluxionClient,
  profileId: string,
  input: { documentId: string; ref: string; text: string },
): Promise<{ ok: true } | { error: string }> {
  const { data: doc } = await fluxion
    .from('documents')
    .select('id, content, status, template_key, template_version')
    .eq('id', input.documentId)
    .maybeSingle()

  if (!doc) return { error: 'Documento no encontrado.' }
  // Solo se edita en borrador (B09): en revisión o aprobado, lo que se revisa
  // tiene que ser lo que hay.
  if (doc.status === 'approved') {
    return { error: 'El documento está aprobado. Prepara una versión nueva para editarlo.' }
  }
  if (doc.status !== 'draft') {
    return { error: 'El documento está en revisión. Vuelve a borrador para editarlo.' }
  }

  // Que la referencia exista en la plantilla. Sin esto, `content` acabaría
  // acumulando claves de versiones antiguas que ya no se muestran en ningún
  // sitio y que nadie volvería a mirar.
  const { data: template } = await fluxion
    .from('document_templates')
    .select('sections')
    .eq('key', doc.template_key)
    .eq('version', doc.template_version)
    .maybeSingle()

  const refs = ((template?.sections ?? []) as Array<{ ref: string }>).map((s) => s.ref)
  if (!refs.includes(input.ref)) {
    return { error: `El apartado ${input.ref} no existe en esta versión de la plantilla.` }
  }

  const content = { ...((doc.content ?? {}) as Record<string, unknown>) }
  const text = input.text.trim()

  if (text) {
    content[input.ref] = {
      text,
      author_id: profileId,
      updated_at: new Date().toISOString(),
    }
  } else {
    delete content[input.ref]
  }

  const { data: updated, error: updErr } = await fluxion
    .from('documents')
    .update({ content, updated_at: new Date().toISOString() })
    .eq('id', input.documentId)
    .select('id')

  if (updErr) {
    console.error('saveSection:', updErr)
    return { error: dbError(updErr, 'No se pudo guardar el apartado.') }
  }
  if (!updated?.length) return { error: 'No tienes permiso para editar este documento.' }
  return { ok: true }
}

type DocumentRow = {
  id: string; status: string; title: string; template_key: string; content: unknown
  ai_system_id: string | null; organization_id: string; version: number | null
}

/**
 * Envía a revisión o devuelve a borrador. Enviar abre la solicitud con la
 * política de la plantilla, y quien redactó algún apartado no puede decidirla
 * (DP-01). `doc` es el documento antes del cambio.
 */
export async function changeStatus(
  fluxion: FluxionClient,
  profileId: string,
  input: { documentId: string; action: DocumentAction },
  /** Comprobación propia antes de enviar; el texto impide el envío. */
  beforeSubmit?: (doc: DocumentRow) => Promise<string | null>,
): Promise<{ doc: DocumentRow } | { error: string }> {
  const { data } = await fluxion
    .from('documents')
    .select('id, status, title, template_key, content, ai_system_id, organization_id, version')
    .eq('id', input.documentId)
    .maybeSingle()

  if (!data) return { error: 'Documento no encontrado.' }
  const doc = data as DocumentRow

  const transition = DOCUMENT_TRANSITIONS[input.action]
  if (doc.status !== transition.from) {
    return {
      error: `Esta acción no se puede aplicar a un documento en estado «${DOCUMENT_STATUS_LABELS[doc.status] ?? doc.status}».`,
    }
  }

  // Solo en el circuito (B11f): sin política para la plantilla no se envía, y
  // quien aprueba solo puede decir sí o no, así que los huecos se comprueban
  // antes de enviarlo, no al votar.
  // Lo que pone la aplicación se congela al enviarlo (C-07): se aprueba lo que se envió.
  let frozen: Record<string, unknown> = {}
  if (input.action === 'submit') {
    if (!(await hasApprovalPolicy(doc.organization_id, 'document', { template_key: doc.template_key }))) {
      return {
        error: `No hay ninguna política de aprobación activa para ${templateMeta(doc.template_key).label}. `
          + 'Configúrala en Administración › Flujos de aprobación antes de enviar el documento.',
      }
    }
    const composed = await composeDocument(input.documentId)
    if (!composed) return { error: 'No se pudo componer el documento.' }
    if (composed.gaps.length > 0) {
      const refs = composed.gaps.map((g) => g.ref).join(', ')
      return { error: `No se puede enviar a aprobación con apartados obligatorios sin cubrir: ${refs}.` }
    }
    const motivo = await beforeSubmit?.(doc)
    if (motivo) return { error: motivo }
    if (composed.orgData) frozen = { frozen_data: composed.orgData }
  }

  const { data: updated, error: updErr } = await fluxion
    .from('documents')
    .update({ status: transition.to, updated_at: new Date().toISOString(), ...frozen })
    .eq('id', input.documentId)
    .select('id')

  if (updErr) {
    console.error('changeStatus:', updErr)
    return { error: dbError(updErr, 'No se pudo cambiar el estado del documento.') }
  }
  if (!updated || updated.length === 0) return { error: 'No tienes permisos para cambiar este documento.' }

  if (input.action === 'submit') {
    const apertura = await openApprovalRequest({
      organizationId: doc.organization_id,
      objectType: 'document',
      objectId: doc.id,
      requestedByProfileId: profileId,
      // Quien redactó algún apartado no decide (DP-01): el motor lo excluye.
      context: { template_key: doc.template_key, prepared_by: documentAuthors(doc.content) },
    })
    if ('error' in apertura || apertura.requestId === null) {
      // Sin solicitud, el documento no puede quedarse «en revisión» esperando a nadie.
      await fluxion.from('documents').update({ status: 'draft' }).eq('id', doc.id)
      return { error: 'error' in apertura ? apertura.error : 'No se pudo abrir la solicitud de aprobación: no hay política aplicable.' }
    }
  }
  if (input.action === 'return') {
    await cancelLiveApprovalRequest('document', doc.id, 'Devuelto a borrador por quien lo preparó.')
  }

  return { doc }
}
