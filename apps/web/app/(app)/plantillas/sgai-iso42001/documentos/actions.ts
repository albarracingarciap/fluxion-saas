'use server'

import { revalidatePath } from 'next/cache'

import { logAuditEvent } from '@/lib/audit'
import { hasAnyRole, rolesOf } from '@/lib/auth/roles'
import { getRoleLabel } from '@/lib/auth/role-labels'
import { composeDocument, type ComposedDocument } from '@/lib/documents/compose'
import { changeStatus, dbError, saveSection } from '@/lib/documents/lifecycle-server'
import { documentAuthors } from '@/lib/documents/lifecycle-rules'
import {
  ORG_DOCUMENT_EDIT_ROLES, orgVersions, reviewDueOn, stepsWithoutApprover, type ApprovalStep,
} from '@/lib/documents/org-documents'
import { SCOPE_DOC_KEY, SCOPE_TEXT_REF, scopeChange, scopeChangeText, type FrozenDocumentData } from '@/lib/documents/org-scope'
import { loadScopeSystems } from '@/lib/documents/org-scope-server'
import { SYSTEM_DOC_KEY, SYSTEM_DOC_STARTER, systemChangeText } from '@/lib/documents/org-system'
import { loadSystemDocumentData } from '@/lib/documents/org-system-server'
import { generateRender } from '@/lib/documents/render'
import {
  ORG_TEMPLATE_KEYS, ORG_TEMPLATE_META, isOrgTemplateKey, type OrgTemplateKey,
} from '@/lib/documents/templates'
import { createClient } from '@/lib/supabase/server'
import { createFluxionClient } from '@/lib/supabase/fluxion'
import { createNoCacheAdminClient } from '@/lib/supabase/ingest'

/**
 * Documentos de la organización (C-04): los que no pertenecen a un sistema,
 * la política de IA (ISO/IEC 42001, §5.2), el alcance (§4.3, C-07) y la
 * descripción del sistema de gestión (§4.4, C-09).
 *
 * Abrir la vista no crea nada. La versión aprobada sigue vigente mientras se
 * prepara la siguiente; la sustitución la hace la base de datos al aprobar.
 */

const RUTA = '/plantillas/sgai-iso42001/documentos'
const SIN_PERMISO = 'Redactan los documentos de la organización el Administrador, el Responsable del SGAI, el CAIO y el Analista de cumplimiento.'

async function ctx() {
  const supabase = createClient()
  const fluxion = createFluxionClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const { data: profile } = await fluxion
    .from('profiles')
    .select('id, user_id, organization_id, full_name, email, role, roles')
    .eq('user_id', user.id)
    .single()
  return profile ? { fluxion, profile, canEdit: hasAnyRole(profile, ORG_DOCUMENT_EDIT_ROLES) } : null
}

type Ctx = NonNullable<Awaited<ReturnType<typeof ctx>>>

type Fila = { id: string; template_key: string; status: string; version: number; approved_at: string | null; updated_at: string }

async function filasDe(c: Ctx, keys: readonly string[]): Promise<Fila[] | null> {
  const { data, error } = await c.fluxion
    .from('documents')
    .select('id, template_key, status, version, approved_at, updated_at')
    .eq('organization_id', c.profile.organization_id)
    .is('ai_system_id', null)
    .in('template_key', [...keys])
    .order('version', { ascending: false })
  if (error) {
    console.error('documentos de la organización:', error)
    return null
  }
  return (data ?? []) as Fila[]
}

type Plantilla = { key: string; version: number; title: string; description: string | null; validity_months: number | null }

async function plantillas(c: Ctx, keys: readonly string[]): Promise<Plantilla[]> {
  const { data } = await c.fluxion
    .from('document_templates')
    .select('key, version, title, description, validity_months')
    .in('key', [...keys])
    .eq('is_active', true)
    .order('version', { ascending: false })
  const filas = (data ?? []) as Plantilla[]
  return keys.flatMap((k) => filas.find((f) => f.key === k) ?? [])
}

const revision = (doc: Fila | null, p: Plantilla) =>
  doc?.approved_at && p.validity_months ? reviewDueOn(doc.approved_at, p.validity_months) : null

export type OrgDocumentItem = {
  key: OrgTemplateKey
  title: string
  description: string | null
  legalRef: string
  current: { version: number; approvedAt: string | null } | null
  working: { version: number; status: string } | null
  /** Fecha (AAAA-MM-DD) de la próxima revisión de la versión vigente. */
  reviewDue: string | null
}

export async function listOrgDocuments(): Promise<{ items: OrgDocumentItem[]; canEdit: boolean } | { error: string }> {
  const c = await ctx()
  if (!c) return { error: 'No autenticado.' }
  const [filas, catalogo] = await Promise.all([filasDe(c, ORG_TEMPLATE_KEYS), plantillas(c, ORG_TEMPLATE_KEYS)])
  if (!filas) return { error: 'No se pudieron leer los documentos de la organización.' }

  return {
    canEdit: c.canEdit,
    items: catalogo.map((p) => {
      const key = p.key as OrgTemplateKey
      const { current, working } = orgVersions(filas.filter((f) => f.template_key === key))
      return {
        key,
        title: p.title,
        description: p.description,
        legalRef: ORG_TEMPLATE_META[key].legalRef,
        current: current && { version: current.version, approvedAt: current.approved_at },
        working: working && { version: working.version, status: working.status },
        reviewDue: revision(current, p),
      }
    }),
  }
}

export type OrgDocumentVersion = { id: string; version: number; status: string; approvedAt: string | null; updatedAt: string }

export type OrgDocumentView = {
  key: OrgTemplateKey
  title: string
  description: string | null
  legalRef: string
  canEdit: boolean
  versions: OrgDocumentVersion[]
  currentId: string | null
  workingId: string | null
  reviewDue: string | null
  /** Qué datos de los que pone la aplicación han cambiado desde que se envió la versión que se muestra (C-07, C-09). */
  change: string | null
  /** La versión que se muestra; null si no se ha empezado. */
  doc: ComposedDocument | null
}

/** `version`: número de versión que se quiere ver. Sin él, la que se prepara y, si no hay, la vigente. */
export async function getOrgDocument(key: string, version?: number): Promise<OrgDocumentView | { error: string } | null> {
  if (!isOrgTemplateKey(key)) return null
  const c = await ctx()
  if (!c) return { error: 'No autenticado.' }
  const [filas, [plantilla]] = await Promise.all([filasDe(c, [key]), plantillas(c, [key])])
  if (!filas) return { error: 'No se pudo leer el documento.' }
  if (!plantilla) return { error: 'No hay ninguna plantilla activa para este documento.' }

  const { current, working } = orgVersions(filas)
  const elegida = (version ? filas.find((f) => f.version === version) : null) ?? working ?? current
  const doc = elegida ? await composeDocument(elegida.id) : null
  if (elegida && !doc) return { error: 'No se pudo componer el documento.' }
  // En borrador los datos son los de ahora, y una versión sustituida ya no tiene que coincidir.
  const comparable = doc?.orgData && (doc.document.status === 'in_review' || doc.document.status === 'approved')
  const change = comparable ? await cambiosDesde(c, key, doc.orgData!) : null

  return {
    key,
    title: plantilla.title,
    description: plantilla.description,
    legalRef: ORG_TEMPLATE_META[key].legalRef,
    canEdit: c.canEdit,
    versions: filas.map((f) => ({ id: f.id, version: f.version, status: f.status, approvedAt: f.approved_at, updatedAt: f.updated_at })),
    currentId: current?.id ?? null,
    workingId: working?.id ?? null,
    reviewDue: revision(current, plantilla),
    change,
    doc,
  }
}

async function cambiosDesde(c: Ctx, key: OrgTemplateKey, enviado: FrozenDocumentData): Promise<string | null> {
  if (key === SYSTEM_DOC_KEY) {
    const ahora = await loadSystemDocumentData(c.fluxion, c.profile.organization_id)
    const texto = ahora && systemChangeText(enviado, ahora)
    return texto && `Han cambiado datos de la organización desde entonces. ${texto}`
  }
  const alcance = await loadScopeSystems(c.fluxion, c.profile.organization_id)
  const cambio = alcance && scopeChange(enviado.systems, alcance.systems)
  return cambio && `Los sistemas del alcance han cambiado desde entonces. ${scopeChangeText(cambio)}`
}

function auditar(c: Ctx, key: OrgTemplateKey, documentId: string | null, change: string, version: number) {
  return logAuditEvent({
    organization_id: c.profile.organization_id,
    actor_id: c.profile.user_id,
    actor_name: c.profile.full_name,
    actor_email: c.profile.email,
    action: 'org.document_changed',
    target_type: 'document',
    target_id: documentId ?? undefined,
    target_label: `${ORG_TEMPLATE_META[key].label} · versión ${version}`,
    metadata: { change, template_key: key, version },
  })
}

function refrescar(key: string) {
  revalidatePath(RUTA)
  revalidatePath(`${RUTA}/${key}`)
}

/** El documento, solo si es de la organización: estas acciones no tocan expedientes de sistemas. */
async function documentoPropio(c: Ctx, documentId: string): Promise<{ id: string; key: OrgTemplateKey; version: number } | null> {
  const { data } = await c.fluxion
    .from('documents')
    .select('id, template_key, version')
    .eq('id', documentId)
    .eq('organization_id', c.profile.organization_id)
    .is('ai_system_id', null)
    .maybeSingle()
  if (!data || !isOrgTemplateKey(data.template_key)) return null
  return { id: data.id, key: data.template_key, version: data.version ?? 1 }
}

type Resultado = { ok: true } | { error: string }

async function preparar(documentId: string) {
  const c = await ctx()
  if (!c) return { error: 'No autenticado.' }
  if (!c.canEdit) return { error: SIN_PERMISO }
  const doc = await documentoPropio(c, documentId)
  return doc ? { c, doc } : { error: 'Documento no encontrado.' }
}

export async function startOrgDocument(key: string): Promise<Resultado> {
  if (!isOrgTemplateKey(key)) return { error: 'Documento no encontrado.' }
  const c = await ctx()
  if (!c) return { error: 'No autenticado.' }
  if (!c.canEdit) return { error: SIN_PERMISO }

  const [filas, [plantilla]] = await Promise.all([filasDe(c, [key]), plantillas(c, [key])])
  if (!filas) return { error: 'No se pudo leer el documento.' }
  if (!plantilla) return { error: 'No hay ninguna plantilla activa para este documento.' }
  // Con una versión ya creada se sigue con ella o se prepara la siguiente.
  if (filas.length === 0) {
    // El alcance parte del texto de la Declaración (C-07). Si no se puede leer, no se empieza sin él.
    const alcance = key === SCOPE_DOC_KEY ? await loadScopeSystems(c.fluxion, c.profile.organization_id) : null
    if (key === SCOPE_DOC_KEY && !alcance) return { error: 'No se pudo leer el alcance actual. Inténtalo de nuevo.' }
    const inicial: Record<string, string> = key === SYSTEM_DOC_KEY ? SYSTEM_DOC_STARTER
      : alcance?.text ? { [SCOPE_TEXT_REF]: alcance.text } : {}
    const autoria = { author_id: c.profile.id, updated_at: new Date().toISOString() }
    const { data, error } = await c.fluxion
      .from('documents')
      .insert({
        organization_id: c.profile.organization_id,
        ai_system_id: null,
        template_key: key,
        template_version: plantilla.version,
        title: plantilla.title,
        created_by: c.profile.id,
        ...(Object.keys(inicial).length > 0
          ? { content: Object.fromEntries(Object.entries(inicial).map(([ref, text]) => [ref, { text, ...autoria }])) }
          : {}),
      })
      .select('id')
      .single()
    // 23505: otra persona lo ha empezado a la vez.
    if (error && error.code !== '23505') {
      console.error('startOrgDocument:', error)
      return { error: 'No se pudo crear el documento.' }
    }
    if (data) await auditar(c, key, data.id, 'started', 1)
  }
  refrescar(key)
  return { ok: true }
}

export async function saveOrgDocumentSection(input: { documentId: string; ref: string; text: string }): Promise<Resultado> {
  const p = await preparar(input.documentId)
  if ('error' in p) return { error: p.error! }
  const res = await saveSection(p.c.fluxion, p.c.profile.id, input)
  if ('error' in res) return res
  refrescar(p.doc.key)
  return { ok: true }
}

export async function submitOrgDocument(documentId: string): Promise<Resultado> {
  const p = await preparar(documentId)
  if ('error' in p) return { error: p.error! }
  const { c, doc } = p
  const res = await changeStatus(c.fluxion, c.profile.id, { documentId, action: 'submit' }, (d) =>
    motivoSinAprobador({
      organizationId: d.organization_id,
      requestedBy: c.profile.id,
      context: { template_key: d.template_key, prepared_by: documentAuthors(d.content) },
    }))
  if ('error' in res) return res
  await auditar(c, doc.key, doc.id, 'submitted', doc.version)
  refrescar(doc.key)
  return { ok: true }
}

export async function returnOrgDocument(documentId: string): Promise<Resultado> {
  const p = await preparar(documentId)
  if ('error' in p) return { error: p.error! }
  const res = await changeStatus(p.c.fluxion, p.c.profile.id, { documentId, action: 'return' })
  if ('error' in res) return res
  await auditar(p.c, p.doc.key, p.doc.id, 'returned', p.doc.version)
  refrescar(p.doc.key)
  return { ok: true }
}

/** Abre la versión siguiente con el mismo contenido. La aprobada sigue vigente. */
export async function newOrgDocumentVersion(documentId: string): Promise<Resultado> {
  const p = await preparar(documentId)
  if ('error' in p) return { error: p.error! }
  const { data: nuevo, error } = await p.c.fluxion.rpc('document_reopen', { p_document_id: documentId })
  if (error || !nuevo) {
    console.error('newOrgDocumentVersion:', error)
    return { error: error ? dbError(error, 'No se pudo preparar la versión nueva.') : 'No se pudo preparar la versión nueva.' }
  }
  await auditar(p.c, p.doc.key, String(nuevo), 'new_version', p.doc.version + 1)
  refrescar(p.doc.key)
  return { ok: true }
}

export async function generateOrgDocumentPdf(documentId: string): Promise<Resultado> {
  const p = await preparar(documentId)
  if ('error' in p) return { error: p.error! }
  const res = await generateRender({
    documentId,
    profileId: p.c.profile.id,
    userId: p.c.profile.user_id,
    profileName: p.c.profile.full_name ?? 'CompaaS IA',
  })
  if (res.error || !res.renderId) return { error: res.error ?? 'No se pudo generar el PDF.' }
  refrescar(p.doc.key)
  if (!res.evidenceId) return { error: 'El PDF se generó, pero no quedó registrado como evidencia. Vuelve a generarlo.' }
  return { ok: true }
}

/**
 * Quién falta para decidir la solicitud, o null si se puede resolver. Resuelve
 * la política como lo hará el motor al abrirla, para no dejar el documento
 * esperando a alguien que no existe.
 */
async function motivoSinAprobador(input: {
  organizationId: string
  requestedBy: string
  context: { template_key: string; prepared_by: string[] }
}): Promise<string | null> {
  const admin = createNoCacheAdminClient()
  const { data: policyId, error: e1 } = await admin.rpc('approval_policy_for', {
    p_organization_id: input.organizationId, p_object_type: 'document', p_context: input.context,
  })
  const { data: snapshot, error: e2 } = policyId
    ? await admin.rpc('approval_snapshot', { p_policy_id: policyId })
    : { data: null, error: null }
  const { data: resuelta, error: e3 } = snapshot
    ? await admin.rpc('approval_resolve_snapshot', {
        p_organization_id: input.organizationId,
        p_snapshot: snapshot,
        p_context: { ...input.context, _requested_by: input.requestedBy },
      })
    : { data: null, error: null }

  const [{ data: perfiles, error: e4 }, { data: comites, error: e5 }] = await Promise.all([
    admin.from('profiles').select('id, role, roles').eq('organization_id', input.organizationId).eq('is_active', true),
    admin.from('committee_members').select('profile_id, committee_id, committees(name)').eq('organization_id', input.organizationId).eq('is_active', true),
  ])
  const fallo = e1 ?? e2 ?? e3 ?? e4 ?? e5
  if (fallo || !resuelta) {
    console.error('motivoSinAprobador:', fallo)
    return 'No se pudo comprobar quién aprueba el documento. Inténtalo de nuevo.'
  }

  const miembros = (comites ?? []) as unknown as Array<{ profile_id: string | null; committee_id: string; committees: { name: string } | null }>
  const { steps, author_can_approve } = resuelta as { steps: ApprovalStep[]; author_can_approve?: boolean }
  const faltan = stepsWithoutApprover({
    steps,
    members: ((perfiles ?? []) as Array<{ id: string; role: string | null; roles: string[] | null }>).map((m) => ({
      id: m.id,
      roles: rolesOf(m),
      committees: miembros.filter((x) => x.profile_id === m.id).map((x) => x.committee_id),
    })),
    preparers: [input.requestedBy, ...input.context.prepared_by],
    authorCanApprove: author_can_approve === true,
  })
  if (faltan.length === 0) return null

  const quien = faltan.map((s) =>
    s.approver_type === 'role' ? `el rol ${getRoleLabel(s.approver_ref)}`
      : s.approver_type === 'profile' ? 'la persona designada'
        : `el comité ${miembros.find((m) => m.committee_id === s.approver_ref)?.committees?.name ?? 'designado'}`).join(' y ')
  return `No se puede enviar: nadie más puede decidir por ${quien}. `
    + 'Quien redacta o envía el documento no lo aprueba. Asigna a otra persona en Administración o cambia la política en Flujos de aprobación.'
}
