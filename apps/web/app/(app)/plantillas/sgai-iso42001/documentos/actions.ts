'use server'

import { randomUUID } from 'crypto'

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
import {
  groupBySeries, isValidSeries, ORG_DOCUMENTS_HREF, orgDocumentHref, PROCEDURE_KEY, PROCEDURE_STARTERS, procedureName,
} from '@/lib/documents/org-procedures'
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
 * la política de IA (ISO/IEC 42001, §5.2), el alcance (§4.3, C-07), la
 * descripción del sistema de gestión (§4.4, C-09) y los procedimientos (§7.5,
 * C-25). De los procedimientos propios hay varios: cada uno es una serie.
 *
 * Abrir la vista no crea nada. La versión aprobada sigue vigente mientras se
 * prepara la siguiente; la sustitución la hace la base de datos al aprobar.
 */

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

type Fila = {
  id: string; template_key: string; title: string; status: string; version: number; approved_at: string | null; updated_at: string
  series_id: string | null; retired_at: string | null; retired_reason: string | null
}

async function filasDe(c: Ctx, keys: readonly string[], seriesId: string | null = null): Promise<Fila[] | null> {
  const consulta = c.fluxion
    .from('documents')
    .select('id, template_key, title, status, version, approved_at, updated_at, series_id, retired_at, retired_reason')
    .eq('organization_id', c.profile.organization_id)
    .is('ai_system_id', null)
    .in('template_key', [...keys])
  const { data, error } = await (seriesId ? consulta.eq('series_id', seriesId) : consulta).order('version', { ascending: false })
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
  href: string
  title: string
  description: string | null
  legalRef: string
  current: { version: number; approvedAt: string | null } | null
  working: { version: number; status: string } | null
  /** Fecha (AAAA-MM-DD) de la próxima revisión de la versión vigente. */
  reviewDue: string | null
}

export type RetiredProcedure = { href: string; title: string; retiredAt: string; reason: string }

export async function listOrgDocuments(): Promise<{
  /** Los documentos de los que hay uno. */
  items: OrgDocumentItem[]
  procedures: OrgDocumentItem[]
  retired: RetiredProcedure[]
  /** Hay plantilla activa para crear procedimientos. */
  canCreate: boolean
  canEdit: boolean
} | { error: string }> {
  const c = await ctx()
  if (!c) return { error: 'No autenticado.' }
  const [filas, catalogo] = await Promise.all([filasDe(c, ORG_TEMPLATE_KEYS), plantillas(c, ORG_TEMPLATE_KEYS)])
  if (!filas) return { error: 'No se pudieron leer los documentos de la organización.' }

  const item = (p: Plantilla, versiones: readonly Fila[], seriesId: string | null): OrgDocumentItem => {
    const key = p.key as OrgTemplateKey
    const { current, working } = orgVersions(versiones)
    return {
      key,
      href: orgDocumentHref(key, seriesId),
      // El nombre de la versión vigente: el nuevo no cuenta hasta que se aprueba.
      title: seriesId ? (current ?? working)!.title : p.title,
      description: seriesId ? null : p.description,
      legalRef: ORG_TEMPLATE_META[key].legalRef,
      current: current && { version: current.version, approvedAt: current.approved_at },
      working: working && { version: working.version, status: working.status },
      reviewDue: revision(current, p),
    }
  }
  const series = groupBySeries(filas)
  const activas = series.filter((s) => s.versions.some((v) => v.status !== 'superseded'))
  const plantilla = catalogo.find((p) => p.key === PROCEDURE_KEY)
  const porNombre = (a: { title: string }, b: { title: string }) => a.title.localeCompare(b.title, 'es')

  return {
    canEdit: c.canEdit,
    canCreate: Boolean(plantilla),
    items: catalogo.filter((p) => p !== plantilla).map((p) => item(p, filas.filter((f) => f.template_key === p.key), null)),
    procedures: plantilla ? activas.map((s) => item(plantilla, s.versions, s.seriesId)).sort(porNombre) : [],
    retired: series.flatMap((s) => {
      const r = s.versions.find((v) => v.retired_at)
      return r ? [{ href: orgDocumentHref(PROCEDURE_KEY, s.seriesId), title: r.title, retiredAt: r.retired_at!, reason: r.retired_reason ?? '' }] : []
    }).sort(porNombre),
  }
}

export type OrgDocumentVersion = { id: string; version: number; status: string; approvedAt: string | null; updatedAt: string }

export type OrgDocumentView = {
  key: OrgTemplateKey
  /** Pantalla del documento, sin versión. */
  href: string
  /** Procedimiento retirado (C-25): cuándo y por qué. */
  retired: { at: string; reason: string } | null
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
export async function getOrgDocument(key: string, version?: number, seriesId: string | null = null): Promise<OrgDocumentView | { error: string } | null> {
  if (!isOrgTemplateKey(key) || !isValidSeries(key, seriesId)) return null
  const c = await ctx()
  if (!c) return { error: 'No autenticado.' }
  const [filas, [plantilla]] = await Promise.all([filasDe(c, [key], seriesId), plantillas(c, [key])])
  if (!filas) return { error: 'No se pudo leer el documento.' }
  if (seriesId && filas.length === 0) return null
  if (!plantilla) return { error: 'No hay ninguna plantilla activa para este documento.' }

  const { current, working } = orgVersions(filas)
  const elegida = (version ? filas.find((f) => f.version === version) : null) ?? working ?? current ?? filas[0]
  const doc = elegida ? await composeDocument(elegida.id) : null
  if (elegida && !doc) return { error: 'No se pudo componer el documento.' }
  // En borrador los datos son los de ahora, y una versión sustituida ya no tiene que coincidir.
  const comparable = doc?.orgData && (doc.document.status === 'in_review' || doc.document.status === 'approved')
  const change = comparable ? await cambiosDesde(c, key, doc.orgData!) : null

  const retirada = filas.find((f) => f.retired_at)

  return {
    key,
    href: orgDocumentHref(key, seriesId),
    retired: retirada ? { at: retirada.retired_at!, reason: retirada.retired_reason ?? '' } : null,
    title: seriesId ? elegida!.title : plantilla.title,
    description: seriesId ? null : plantilla.description,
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

function auditar(c: Ctx, doc: Propio, change: string, extra: Record<string, unknown> = {}) {
  return logAuditEvent({
    organization_id: c.profile.organization_id,
    actor_id: c.profile.user_id,
    actor_name: c.profile.full_name,
    actor_email: c.profile.email,
    action: 'org.document_changed',
    target_type: 'document',
    target_id: doc.id,
    target_label: `${doc.seriesId ? doc.title : ORG_TEMPLATE_META[doc.key].label} · versión ${doc.version}`,
    metadata: { change, template_key: doc.key, version: doc.version, ...extra },
  })
}

function refrescar(doc: { key: string; seriesId: string | null }) {
  revalidatePath(ORG_DOCUMENTS_HREF)
  revalidatePath(orgDocumentHref(doc.key, doc.seriesId))
}

type Propio = { id: string; key: OrgTemplateKey; title: string; version: number; seriesId: string | null }

/** El documento, solo si es de la organización: estas acciones no tocan expedientes de sistemas. */
async function documentoPropio(c: Ctx, documentId: string): Promise<Propio | null> {
  const { data } = await c.fluxion
    .from('documents')
    .select('id, template_key, title, version, series_id')
    .eq('id', documentId)
    .eq('organization_id', c.profile.organization_id)
    .is('ai_system_id', null)
    .maybeSingle()
  if (!data || !isOrgTemplateKey(data.template_key)) return null
  return { id: data.id, key: data.template_key, title: data.title, version: data.version ?? 1, seriesId: data.series_id }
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
  if (!isOrgTemplateKey(key) || key === PROCEDURE_KEY) return { error: 'Documento no encontrado.' }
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
      : alcance?.text ? { [SCOPE_TEXT_REF]: alcance.text } : PROCEDURE_STARTERS[key] ?? {}
    const res = await crear(c, plantilla, plantilla.title, null, inicial)
    if ('error' in res) return res
  }
  refrescar({ key, seriesId: null })
  return { ok: true }
}

async function crear(
  c: Ctx, plantilla: Plantilla, title: string, seriesId: string | null, inicial: Record<string, string>,
): Promise<Resultado> {
  const autoria = { author_id: c.profile.id, updated_at: new Date().toISOString() }
  const { data, error } = await c.fluxion
    .from('documents')
    .insert({
      organization_id: c.profile.organization_id,
      ai_system_id: null,
      template_key: plantilla.key,
      template_version: plantilla.version,
      title,
      created_by: c.profile.id,
      ...(seriesId ? { series_id: seriesId } : {}),
      ...(Object.keys(inicial).length > 0
        ? { content: Object.fromEntries(Object.entries(inicial).map(([ref, text]) => [ref, { text, ...autoria }])) }
        : {}),
    })
    .select('id')
    .single()
  // 23505: otra persona lo ha empezado a la vez.
  if (error && error.code !== '23505') {
    console.error('crear documento de la organización:', error)
    return { error: 'No se pudo crear el documento.' }
  }
  if (data) await auditar(c, { id: data.id, key: plantilla.key as OrgTemplateKey, title, version: 1, seriesId }, 'started')
  return { ok: true }
}

// ── Procedimientos propios (C-25) ───────────────────────────────────────────

/** Nombres de los demás procedimientos no retirados; null si no se pudieron leer. */
async function nombresOcupados(c: Ctx, exceptoSerie: string | null): Promise<string[] | null> {
  const filas = await filasDe(c, [PROCEDURE_KEY])
  return filas && filas.filter((f) => f.status !== 'superseded' && f.series_id !== exceptoSerie).map((f) => f.title)
}

export async function startOrgProcedure(input: string): Promise<{ ok: true; href: string } | { error: string }> {
  const c = await ctx()
  if (!c) return { error: 'No autenticado.' }
  if (!c.canEdit) return { error: SIN_PERMISO }
  const [ocupados, [plantilla]] = await Promise.all([nombresOcupados(c, null), plantillas(c, [PROCEDURE_KEY])])
  if (!ocupados) return { error: 'No se pudieron leer los procedimientos.' }
  if (!plantilla) return { error: 'No hay ninguna plantilla activa para los procedimientos.' }
  const nombre = procedureName(input, ocupados)
  if ('error' in nombre) return nombre
  const seriesId = randomUUID()
  const res = await crear(c, plantilla, nombre.name, seriesId, {})
  if ('error' in res) return res
  refrescar({ key: PROCEDURE_KEY, seriesId })
  return { ok: true, href: orgDocumentHref(PROCEDURE_KEY, seriesId) }
}

async function prepararProcedimiento(documentId: string) {
  const p = await preparar(documentId)
  return 'error' in p || p.doc.seriesId ? p : { error: 'Procedimiento no encontrado.' }
}

export async function renameOrgProcedure(documentId: string, input: string): Promise<Resultado> {
  const p = await prepararProcedimiento(documentId)
  if ('error' in p) return { error: p.error! }
  const { c, doc } = p
  const ocupados = await nombresOcupados(c, doc.seriesId)
  if (!ocupados) return { error: 'No se pudieron leer los procedimientos.' }
  const nombre = procedureName(input, ocupados)
  if ('error' in nombre) return nombre
  if (nombre.name === doc.title) return { ok: true }
  const { data, error } = await c.fluxion.from('documents')
    .update({ title: nombre.name, updated_at: new Date().toISOString() })
    .eq('id', doc.id).eq('status', 'draft').select('id')
  if (error) {
    console.error('renameOrgProcedure:', error)
    return { error: dbError(error, 'No se pudo cambiar el nombre.') }
  }
  if (!data?.length) return { error: 'El nombre solo se cambia en borrador.' }
  await auditar(c, { ...doc, title: nombre.name }, 'renamed', { previous_title: doc.title })
  refrescar(doc)
  return { ok: true }
}

/** Borra el borrador. Si había una versión vigente, sigue como estaba. */
export async function discardOrgProcedure(documentId: string): Promise<Resultado> {
  const p = await prepararProcedimiento(documentId)
  if ('error' in p) return { error: p.error! }
  const { c, doc } = p
  const { error } = await createNoCacheAdminClient().rpc('org_procedure_discard', {
    p_organization_id: c.profile.organization_id, p_document_id: doc.id,
  })
  if (error) {
    console.error('discardOrgProcedure:', error)
    return { error: dbError(error, 'No se pudo descartar el borrador.') }
  }
  await auditar(c, doc, 'discarded')
  // Sin revalidar: la pantalla del borrador ya no existe, y quien llama pasa a otra.
  return { ok: true }
}

/** Deja de estar vigente. Las versiones y los PDF se conservan para consulta. */
export async function retireOrgProcedure(documentId: string, reason: string): Promise<Resultado> {
  const p = await prepararProcedimiento(documentId)
  if ('error' in p) return { error: p.error! }
  const { c, doc } = p
  const motivo = reason.trim()
  if (!motivo) return { error: 'Indica por qué se retira.' }
  const { error } = await createNoCacheAdminClient().rpc('org_procedure_retire', {
    p_organization_id: c.profile.organization_id, p_document_id: doc.id, p_profile_id: c.profile.id, p_reason: motivo,
  })
  if (error) {
    console.error('retireOrgProcedure:', error)
    return { error: dbError(error, 'No se pudo retirar el procedimiento.') }
  }
  await auditar(c, doc, 'retired', { reason: motivo })
  refrescar(doc)
  return { ok: true }
}

export async function saveOrgDocumentSection(input: { documentId: string; ref: string; text: string }): Promise<Resultado> {
  const p = await preparar(input.documentId)
  if ('error' in p) return { error: p.error! }
  const res = await saveSection(p.c.fluxion, p.c.profile.id, input)
  if ('error' in res) return res
  refrescar(p.doc)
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
  await auditar(c, doc, 'submitted')
  refrescar(doc)
  return { ok: true }
}

export async function returnOrgDocument(documentId: string): Promise<Resultado> {
  const p = await preparar(documentId)
  if ('error' in p) return { error: p.error! }
  const res = await changeStatus(p.c.fluxion, p.c.profile.id, { documentId, action: 'return' })
  if ('error' in res) return res
  await auditar(p.c, p.doc, 'returned')
  refrescar(p.doc)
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
  await auditar(p.c, { ...p.doc, id: String(nuevo), version: p.doc.version + 1 }, 'new_version')
  refrescar(p.doc)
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
  refrescar(p.doc)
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
