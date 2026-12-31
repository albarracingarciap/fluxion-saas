'use server'

import { revalidatePath } from 'next/cache'

import { logAuditEvent } from '@/lib/audit'
import { hasAnyRole } from '@/lib/auth/roles'
import { ORG_DOCUMENT_EDIT_ROLES } from '@/lib/documents/org-documents'
import {
  climateError, CONTEXT_HREF, issueError, partyError, requirementError, defaultReviewDate,
  type ClimateInput, type ContextRegistry, type IssueInput, type OrgProfile, type PartyInput, type RequirementInput,
} from '@/lib/iso/context'
import { loadContextRegistry } from '@/lib/iso/context-server'
import { createFluxionClient } from '@/lib/supabase/fluxion'
import { createClient } from '@/lib/supabase/server'

/**
 * Contexto y partes interesadas (C-06; ISO/IEC 42001, §4.1 y §4.2). Editan
 * quienes redactan los documentos de la organización; los permisos se repiten
 * en la base de datos. No se borra nada: se cierra con motivo.
 */

const SIN_PERMISO = 'Editan el contexto el Administrador, el Responsable del SGAI, el CAIO y el Analista de cumplimiento.'

const TABLA = {
  issue: 'organization_context_issues',
  party: 'organization_interested_parties',
  requirement: 'organization_interested_party_requirements',
} as const
const COSA = { issue: 'Cuestión', party: 'Parte interesada', requirement: 'Requisito', climate: 'Cambio climático' } as const

export type ContextEntity = keyof typeof TABLA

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
type Resultado = { ok: true } | { error: string }

export type ContextView = {
  registry: ContextRegistry
  canEdit: boolean
  profile: OrgProfile
  members: Array<{ id: string; name: string; active: boolean }>
  today: string
  defaultReview: string
}

export async function getContextView(): Promise<ContextView | { error: string }> {
  const c = await ctx()
  if (!c) return { error: 'No autenticado.' }
  const orgId = c.profile.organization_id as string
  const [registry, { data: org }, { data: perfiles }] = await Promise.all([
    loadContextRegistry(c.fluxion, orgId),
    c.fluxion.from('organizations').select('sector, size, geography, normative_modules').eq('id', orgId).maybeSingle(),
    c.fluxion.from('profiles').select('id, full_name, display_name, is_active').eq('organization_id', orgId),
  ])
  if (!registry) return { error: 'No se pudo leer el contexto de la organización.' }
  const ahora = new Date().toISOString()
  return {
    registry,
    canEdit: c.canEdit,
    profile: {
      sector: (org?.sector as string | null) ?? null,
      size: (org?.size as string | null) ?? null,
      geography: (org?.geography as string[] | null) ?? [],
      modules: (org?.normative_modules as string[] | null) ?? [],
    },
    members: ((perfiles ?? []) as Array<{ id: string; full_name: string | null; display_name: string | null; is_active: boolean | null }>)
      .map((p) => ({ id: p.id, name: p.display_name || p.full_name || 'Usuario', active: p.is_active !== false })),
    today: ahora.slice(0, 10),
    defaultReview: defaultReviewDate(ahora),
  }
}

function terminar(c: Ctx, cosa: keyof typeof COSA, id: string, nombre: string, change: string, extra: Record<string, unknown> = {}): { ok: true } {
  void logAuditEvent({
    organization_id: c.profile.organization_id,
    actor_id: c.profile.id,
    actor_name: c.profile.full_name ?? undefined,
    actor_email: c.profile.email ?? undefined,
    action: 'org.context_updated',
    target_type: 'organization',
    target_id: id,
    target_label: nombre ? `${COSA[cosa]}: ${nombre}` : COSA[cosa],
    metadata: { entity: cosa, change, ...extra },
  })
  revalidatePath(CONTEXT_HREF)
  revalidatePath('/plantillas/sgai-iso42001')
  return { ok: true }
}

async function editor(): Promise<Ctx | { error: string }> {
  const c = await ctx()
  if (!c) return { error: 'No autenticado.' }
  return c.canEdit ? c : { error: SIN_PERMISO }
}

/** Los mensajes de las reglas de la base de datos están en español; los demás no se enseñan. */
function fallo(error: { message: string; code?: string }): { error: string } {
  console.error('[contexto]', error.message)
  return { error: error.code === '23514' && !error.message.includes('constraint') ? error.message : 'No se pudo guardar. Inténtalo de nuevo.' }
}

/** Alta (sin `id`) o cambio de una fila de la organización. */
async function guardar(c: Ctx, tabla: string, id: string | null, valores: Record<string, unknown>): Promise<{ id: string } | { error: string }> {
  const comun = { ...valores, updated_by: c.profile.id }
  const { data, error } = id
    ? await c.fluxion.from(tabla).update(comun).eq('id', id).eq('organization_id', c.profile.organization_id).select('id').maybeSingle()
    : await c.fluxion.from(tabla).insert({ ...comun, organization_id: c.profile.organization_id, created_by: c.profile.id }).select('id').maybeSingle()
  if (error) return fallo(error)
  return data ? { id: data.id as string } : { error: 'No se encontró. Vuelve a cargar la página.' }
}

export async function saveContextIssue(id: string | null, input: IssueInput): Promise<Resultado> {
  const c = await editor()
  if ('error' in c) return c
  const falta = issueError(input)
  if (falta) return { error: falta }
  const r = await guardar(c, TABLA.issue, id, {
    kind: input.kind, category: input.category, title: input.title.trim(), description: input.description.trim() || null,
    effect: input.effect.trim(), owner_profile_id: input.ownerProfileId || null, review_date: input.reviewDate,
  })
  return 'error' in r ? r : terminar(c, 'issue', r.id, input.title.trim(), id ? 'updated' : 'created')
}

export async function saveClimateAssessment(input: ClimateInput): Promise<Resultado> {
  const c = await editor()
  if ('error' in c) return c
  const falta = climateError(input)
  if (falta) return { error: falta }
  const orgId = c.profile.organization_id as string
  const { data: previa, error: lectura } = await c.fluxion
    .from('organization_climate_assessments').select('relevant').eq('organization_id', orgId).maybeSingle()
  if (lectura) return fallo(lectura)
  const valores = { relevant: input.relevant, justification: input.justification.trim(), review_date: input.reviewDate, updated_by: c.profile.id }
  const { error } = previa
    ? await c.fluxion.from('organization_climate_assessments').update(valores).eq('organization_id', orgId)
    : await c.fluxion.from('organization_climate_assessments').insert({ ...valores, organization_id: orgId, created_by: c.profile.id })
  if (error) return fallo(error)
  return terminar(c, 'climate', orgId, '', previa ? 'updated' : 'created', { relevant: input.relevant, previous_relevant: previa?.relevant ?? null })
}

/** Revisada sin cambios: solo mueve la próxima revisión 12 meses desde hoy. */
export async function confirmContextReview(issueId: string | 'climate'): Promise<Resultado> {
  const c = await editor()
  if ('error' in c) return c
  const orgId = c.profile.organization_id as string
  const valores = { review_date: defaultReviewDate(new Date().toISOString()), updated_by: c.profile.id }
  if (issueId === 'climate') {
    const { data, error } = await c.fluxion.from('organization_climate_assessments').update(valores)
      .eq('organization_id', orgId).select('organization_id').maybeSingle()
    if (error) return fallo(error)
    return data ? terminar(c, 'climate', orgId, '', 'reviewed') : { error: 'El cambio climático aún no se ha valorado.' }
  }
  const { data, error } = await c.fluxion.from(TABLA.issue).update(valores)
    .eq('id', issueId).eq('organization_id', orgId).is('closed_at', null).select('id, title').maybeSingle()
  if (error) return fallo(error)
  return data ? terminar(c, 'issue', data.id, data.title, 'reviewed') : { error: 'No se encontró. Vuelve a cargar la página.' }
}

/** Al dar de alta una parte puede ir su primer requisito, sin decidir. */
export async function saveInterestedParty(
  id: string | null, input: PartyInput, first?: Pick<RequirementInput, 'requirement' | 'source'> | null,
): Promise<Resultado> {
  const c = await editor()
  if ('error' in c) return c
  const requisito = !id && first?.requirement.trim() ? { ...first, addressed: null, treatment: '' } : null
  const falta = partyError(input) ?? (requisito && requirementError(requisito))
  if (falta) return { error: falta }
  const r = await guardar(c, TABLA.party, id, { kind: input.kind, party_type: input.type, name: input.name.trim(), notes: input.notes.trim() || null })
  if ('error' in r) return r
  terminar(c, 'party', r.id, input.name.trim(), id ? 'updated' : 'created')
  if (requisito) {
    const q = await savePartyRequirement(null, r.id, requisito)
    if ('error' in q) return { error: `La parte interesada se ha guardado, pero no su requisito: ${q.error}` }
  }
  return { ok: true }
}

export async function savePartyRequirement(id: string | null, partyId: string, input: RequirementInput): Promise<Resultado> {
  const c = await editor()
  if ('error' in c) return c
  const falta = requirementError(input)
  if (falta) return { error: falta }
  const r = await guardar(c, TABLA.requirement, id, {
    ...(id ? {} : { party_id: partyId }),
    requirement: input.requirement.trim(), source: input.source, addressed: input.addressed,
    treatment: input.addressed === null ? null : input.treatment.trim(),
  })
  return 'error' in r ? r : terminar(c, 'requirement', r.id, input.requirement.trim(), id ? 'updated' : 'created', { addressed: input.addressed })
}

/** Cierra con motivo o, sin él (`null`), reabre. */
export async function setContextClosed(entity: ContextEntity, id: string, reason: string | null): Promise<Resultado> {
  const c = await editor()
  if ('error' in c) return c
  if (!Object.hasOwn(TABLA, entity)) return { error: 'No se encontró.' }
  const motivo = reason?.trim() ?? null
  if (motivo === '') return { error: 'Explica por qué se cierra.' }
  const campo = entity === 'issue' ? 'title' : entity === 'party' ? 'name' : 'requirement'
  const { data, error } = await c.fluxion.from(TABLA[entity])
    .update({ closed_at: motivo ? new Date().toISOString() : null, closed_reason: motivo, updated_by: c.profile.id })
    .eq('id', id).eq('organization_id', c.profile.organization_id).select('*').maybeSingle()
  if (error) return fallo(error)
  if (!data) return { error: 'No se encontró. Vuelve a cargar la página.' }
  return terminar(c, entity, id, String(data[campo]), motivo ? 'closed' : 'reopened', motivo ? { reason: motivo } : {})
}
