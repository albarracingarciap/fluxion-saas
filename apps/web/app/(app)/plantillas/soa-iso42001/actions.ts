'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

import { getAppAuthState } from '@/lib/auth/app-state'
import { createFluxionClient, createAdminFluxionClient } from '@/lib/supabase/fluxion'
import { ISO_42001_CONTROLS } from '@/lib/templates/iso42001-catalog'
import { insertAiSystemHistoryEvents } from '@/lib/ai-systems/history'
import { hasAnyRole, type RoleHolder } from '@/lib/auth/roles'
import { syncAisiaSoaControls } from '@/lib/aisia/soa-sync'
import { loadSoaProposals } from '@/lib/soa/proposal-facts'
import { syncOrgDocumentSoaEvidence } from '@/lib/documents/org-policy'
import { SOA_EDIT_ROLES, SOA_REOPEN_ROLES, soaEditBlock } from '@/lib/soa/permissions'
import { composeDocument } from '@/lib/documents/compose'
import { cancelLiveApprovalRequest, hasApprovalPolicy, openApprovalRequest } from '@/lib/approvals/open'

/**
 * Motivo por el que el miembro no puede modificar la Declaración ahora, o null.
 * Toda acción que escriba en ella debe llamarla: van con service role (C-01).
 */
async function soaBlock(
  adminClient: ReturnType<typeof createAdminFluxionClient>,
  organizationId: string,
  holder: RoleHolder,
): Promise<string | null> {
  const { data: meta, error } = await adminClient
    .from('organization_soa_metadata')
    .select('lifecycle_status')
    .eq('organization_id', organizationId)
    .maybeSingle()
  // Sin saber el estado no se escribe: una Declaración aprobada parecería borrador.
  if (error) {
    console.error('Error reading SoA status:', error)
    return 'No se pudo comprobar el estado de la Declaración. Inténtalo de nuevo.'
  }
  return soaEditBlock(holder, meta?.lifecycle_status as string | null | undefined)
}

export async function initializeSoA(_formData: FormData) {
  const adminClient = createAdminFluxionClient()
  const { user, membership, onboardingCompleted } = await getAppAuthState()

  if (!user) redirect('/login')
  if (!membership || !onboardingCompleted) redirect('/onboarding')

  // Check if SoA is already initialized — usar adminClient para ignorar RLS
  const { count } = await adminClient
    .from('organization_soa_controls')
    .select('*', { count: 'exact', head: true })
    .eq('organization_id', membership.organization_id)

  if (count && count > 0) {
    return { success: true, message: 'SoA already initialized' }
  }

  // Upsert los 38 controles (ignoreDuplicates evita el error si alguno ya existe)
  const payload = ISO_42001_CONTROLS.map((control) => ({
    organization_id: membership.organization_id,
    control_code: control.id,
    is_applicable: false,
    status: 'not_started',
  }))

  const { error } = await adminClient
    .from('organization_soa_controls')
    .upsert(payload, { onConflict: 'organization_id,control_code', ignoreDuplicates: true })

  if (error) {
    console.error('Error initializing SoA:', error)
    throw new Error('Error al inicializar SoA: ' + error.message)
  }

  revalidatePath('/plantillas/soa-iso42001')
  return { success: true }
}

export type SoAControlUpdatePayload = {
  id: string
  isApplicable: boolean
  justification: string | null
  status: string
  ownerUserId: string | null
  notes: string | null
  validationEvidenceId: string | null
  linkedSystemIds: string[]
}

export async function updateSoAControl(input: SoAControlUpdatePayload) {
  const fluxion = createFluxionClient()
  const adminClient = createAdminFluxionClient()
  const { user, profile, membership, onboardingCompleted } = await getAppAuthState()

  if (!user) redirect('/login')
  if (!membership || !onboardingCompleted || !profile) redirect('/onboarding')

  const bloqueo = await soaBlock(adminClient, membership.organization_id, profile)
  if (bloqueo) return { error: bloqueo }

  // `owner_user_id` referencia auth.users: el selector envía el user_id del
  // miembro. Se comprueba que pertenece a la organización, porque la escritura
  // va con service role.
  if (input.ownerUserId) {
    const { data: owner } = await adminClient
      .from('profiles')
      .select('id')
      .eq('organization_id', membership.organization_id)
      .eq('user_id', input.ownerUserId)
      .maybeSingle()
    if (!owner) {
      return { error: 'El propietario seleccionado no pertenece a la organización.' }
    }
  }

  // 1. Update main control (adminClient — RLS roto hasta migración 058)
  const { data: control, error: updateError } = await adminClient
    .from('organization_soa_controls')
    .update({
      is_applicable: input.isApplicable,
      justification: input.justification,
      status: input.status,
      owner_user_id: input.ownerUserId,
      validation_evidence_id: input.validationEvidenceId,
      notes: input.notes,
    })
    .eq('id', input.id)
    .eq('organization_id', membership.organization_id)
    .select('control_code')
    .single()

  if (updateError) {
    console.error('Error updating SoA control:', updateError)
    return { error: 'No se pudo actualizar el control.' }
  }

  // 2. Synchronize System Links (adminClient — misma razón)
  await adminClient
    .from('organization_soa_system_links')
    .delete()
    .eq('soa_control_id', input.id)

  // Insert new links
  if (input.linkedSystemIds.length > 0) {
    const linkPayload = input.linkedSystemIds.map((systemId) => ({
      soa_control_id: input.id,
      ai_system_id: systemId,
    }))

    const { error: linkError } = await adminClient
      .from('organization_soa_system_links')
      .insert(linkPayload)

    if (linkError) {
      console.error('Error synchronizing SoA system links:', linkError)
      return { error: 'No se pudieron sincronizar los sistemas vinculados.' }
    }

    // 3. Push to History
    const historyEvents = input.linkedSystemIds.map((systemId) => ({
      ai_system_id: systemId,
      organization_id: membership.organization_id,
      event_type: 'soa_control_updated',
      event_title: `Actualización de control aplicable: ${control.control_code}`,
      event_summary: `El control ${control.control_code} ha sido documentado o actualizado en la Declaración de Aplicabilidad de la organización.`,
      actor_user_id: user.id,
      payload: {
        control_id: input.id,
        control_code: control.control_code,
        status: input.status,
      },
    }))

    await insertAiSystemHistoryEvents(fluxion, historyEvents)
  }

  // 4. Record in SoA Change Log
  // adminClient: la tabla tiene RLS sin políticas, así que con el cliente del
  // usuario la inserción se rechazaba. `actor_user_id` referencia profiles.id.
  const { error: logError } = await adminClient.from('soa_controls_log').insert({
    soa_control_id: input.id,
    organization_id: membership.organization_id,
    actor_user_id: profile.id,
    control_code: control.control_code,
    is_applicable: input.isApplicable,
    justification: input.justification,
    status: input.status,
    notes: input.notes,
    validation_evidence_id: input.validationEvidenceId,
    linked_system_ids: input.linkedSystemIds,
  })

  if (logError) {
    console.error('Error recording SoA control log:', logError)
  }

  revalidatePath('/plantillas/soa-iso42001')
  return { success: true }
}

/**
 * Acepta la propuesta «Implantado» de un control (B17e2). Se recalcula aquí:
 * si ya no se cumple, no se aplica. Solo con la Declaración en borrador.
 */
export async function acceptSoAProposal(input: { id: string }) {
  const fluxion = createFluxionClient()
  const adminClient = createAdminFluxionClient()
  const { user, profile, membership, onboardingCompleted } = await getAppAuthState()

  if (!user) redirect('/login')
  if (!membership || !onboardingCompleted || !profile) redirect('/onboarding')
  const organizationId = membership.organization_id

  const bloqueo = await soaBlock(adminClient, organizationId, profile)
  if (bloqueo) return { error: bloqueo }

  const { data: control } = await adminClient
    .from('organization_soa_controls')
    .select('id, control_code, is_applicable, justification, status, validation_evidence_id, notes, organization_soa_system_links ( ai_system_id )')
    .eq('id', input.id)
    .eq('organization_id', organizationId)
    .maybeSingle()
  if (!control) return { error: 'No se encontró el control.' }

  const sinPropuesta = { error: 'La propuesta ya no está vigente: revisa el control y cámbialo a mano si procede.' }
  const linkedSystemIds = ((control.organization_soa_system_links ?? []) as Array<{ ai_system_id: string }>).map((l) => l.ai_system_id)

  const { data: systems } = linkedSystemIds.length
    ? await adminClient.from('ai_systems').select('id, name').eq('organization_id', organizationId).in('id', linkedSystemIds)
    : { data: [] }
  const proposal = (await loadSoaProposals(
    adminClient,
    organizationId,
    [{ code: control.control_code, isApplicable: control.is_applicable, status: control.status, linkedSystemIds }],
    Object.fromEntries(((systems ?? []) as Array<{ id: string; name: string }>).map((s) => [s.id, s.name])),
  ))[control.control_code]
  if (!proposal) return sinPropuesta

  const notes = [control.notes?.trim(), `Propuesta aceptada: ${proposal.reason}`].filter(Boolean).join('\n')

  // La evidencia de la propuesta se anota si el control no tiene ya otra válida (C-05).
  let evidenceId = control.validation_evidence_id as string | null
  if (proposal.evidenceId) {
    const { data: previa } = evidenceId
      ? await adminClient.from('system_evidences').select('status').eq('id', evidenceId).eq('organization_id', organizationId).maybeSingle()
      : { data: null }
    if (previa?.status !== 'valid') evidenceId = proposal.evidenceId
  }

  const { error } = await adminClient
    .from('organization_soa_controls')
    .update({ status: 'implemented', notes, validation_evidence_id: evidenceId })
    .eq('id', control.id)
    .eq('organization_id', organizationId)
  if (error) return { error: error.message }

  if (linkedSystemIds.length > 0) await insertAiSystemHistoryEvents(fluxion, linkedSystemIds.map((systemId) => ({
    ai_system_id: systemId,
    organization_id: organizationId,
    event_type: 'soa_control_updated',
    event_title: `Actualización de control aplicable: ${control.control_code}`,
    event_summary: `El control ${control.control_code} pasa a «Implantado» en la Declaración de Aplicabilidad aceptando su propuesta: ${proposal.reason}`,
    actor_user_id: user.id,
    payload: { control_id: control.id, control_code: control.control_code, status: 'implemented', proposal: proposal.reason },
  })))

  const { error: logError } = await adminClient.from('soa_controls_log').insert({
    soa_control_id: control.id,
    organization_id: organizationId,
    actor_user_id: profile.id,
    control_code: control.control_code,
    is_applicable: control.is_applicable,
    justification: control.justification,
    status: 'implemented',
    notes,
    validation_evidence_id: evidenceId,
    linked_system_ids: linkedSystemIds,
  })
  if (logError) console.error('Error recording SoA control log:', logError)

  revalidatePath('/plantillas/soa-iso42001')
  return { success: true }
}

export async function bulkUpdateApplicability(
  controlDbIds: string[],
  isApplicable: boolean
) {
  const adminClient = createAdminFluxionClient()
  const { user, profile, membership, onboardingCompleted } = await getAppAuthState()

  if (!user) redirect('/login')
  if (!membership || !onboardingCompleted) redirect('/onboarding')
  if (controlDbIds.length === 0) return { success: true }

  const bloqueo = await soaBlock(adminClient, membership.organization_id, profile)
  if (bloqueo) return { error: bloqueo }

  const { error } = await adminClient
    .from('organization_soa_controls')
    .update({
      is_applicable: isApplicable,
      status: isApplicable ? 'not_started' : 'not_started',
    })
    .in('id', controlDbIds)
    .eq('organization_id', membership.organization_id)

  if (error) {
    console.error('Error in bulk update:', error)
    return { error: 'No se pudo actualizar la aplicabilidad de los controles.' }
  }

  revalidatePath('/plantillas/soa-iso42001')
  return { success: true }
}

/**
 * Guarda la cabecera. No admite los datos de la aprobación (quién, cargo y
 * fecha): los escribe el circuito (`lib/approvals/effects.ts`).
 */
export async function updateSoAMetadata(input: {
  version: string
  owner_name: string
  next_review_date: string | null
  scope: string
  scope_system_tags: string[]
}) {
  const { user, profile, membership, onboardingCompleted } = await getAppAuthState()
  const adminClient = createAdminFluxionClient()

  if (!user) redirect('/login')
  if (!membership || !onboardingCompleted) redirect('/onboarding')

  const bloqueo = await soaBlock(adminClient, membership.organization_id, profile)
  if (bloqueo) return { error: bloqueo }

  const { error } = await adminClient
    .from('organization_soa_metadata')
    .upsert({
      organization_id: membership.organization_id,
      version: input.version,
      owner_name: input.owner_name,
      next_review_date: input.next_review_date || null,
      scope: input.scope,
      scope_system_tags: input.scope_system_tags,
      updated_at: new Date().toISOString(),
    })

  if (error) {
    console.error('Error updating SoA metadata:', error)
    return { error: 'No se pudieron actualizar los metadatos de la cabecera.' }
  }

  revalidatePath('/plantillas/soa-iso42001')
  return { success: true }
}

/**
 * Envía la Declaración a revisión o la devuelve a borrador. La aprobación se
 * decide siempre en Flujos de aprobación (B11g): enviarla abre la solicitud.
 */
export async function transitionSoAStatus(
  newStatus: 'under_review' | 'draft'
) {
  const adminClient = createAdminFluxionClient()
  const { user, profile, membership, onboardingCompleted } = await getAppAuthState()

  if (!user) redirect('/login')
  if (!membership || !onboardingCompleted || !profile) redirect('/onboarding')

  // Rol del perfil de la sesión. Antes se buscaba por `id = user.id` y el
  // servidor rechazaba todos los cambios de estado.
  const roleHolder = profile

  // Role-gate transitions
  if (newStatus === 'under_review' && !hasAnyRole(roleHolder, SOA_EDIT_ROLES)) {
    return { error: 'No tienes permisos para enviar el documento a revisión.' }
  }
  if (newStatus === 'draft' && !hasAnyRole(roleHolder, SOA_REOPEN_ROLES)) {
    return { error: 'No tienes permisos para reabrir el documento SoA.' }
  }

  // Solo en el circuito (B11g). La Declaración es una por organización: su
  // solicitud usa el id de la organización.
  if (newStatus === 'under_review' && !(await hasApprovalPolicy(membership.organization_id, 'soa'))) {
    return { error: 'No hay ninguna política de aprobación activa para la Declaración de Aplicabilidad. Configúrala en Administración › Flujos de aprobación antes de enviarla.' }
  }

  // No se envía con controles aplicables sin justificar: quien vota solo puede
  // aprobar o rechazar.
  if (newStatus === 'under_review') {
    const { data: incomplete } = await adminClient
      .from('organization_soa_controls')
      .select('control_code', { count: 'exact', head: false })
      .eq('organization_id', membership.organization_id)
      .eq('is_applicable', true)
      .or('justification.is.null,justification.eq.')

    if (incomplete && incomplete.length > 0) {
      return {
        error: `No se puede enviar a aprobación: ${incomplete.length} control${incomplete.length > 1 ? 'es aplicables carecen' : ' aplicable carece'} de justificación (${incomplete.map((c) => c.control_code).slice(0, 5).join(', ')}${incomplete.length > 5 ? '…' : ''}).`,
      }
    }
  }

  // Fetch current status for audit log
  const { data: currentMeta } = await adminClient
    .from('organization_soa_metadata')
    .select('lifecycle_status, approved_by')
    .eq('organization_id', membership.organization_id)
    .maybeSingle()

  const fromStatus: string | null = currentMeta?.lifecycle_status ?? null

  const updatePayload: Record<string, unknown> = { lifecycle_status: newStatus }

  const { error } = await adminClient
    .from('organization_soa_metadata')
    .upsert(
      { organization_id: membership.organization_id, ...updatePayload },
      { onConflict: 'organization_id', ignoreDuplicates: false }
    )

  if (error) {
    console.error('Error transitioning SoA status:', error)
    return { error: 'No se pudo actualizar el estado del documento.' }
  }

  // Audit log — fire and forget (don't block on failure)
  adminClient
    .from('soa_lifecycle_log')
    .insert({
      organization_id: membership.organization_id,
      actor_user_id: profile.id,
      from_status: fromStatus,
      to_status: newStatus,
    })
    .then(({ error: logError }) => {
      if (logError) console.error('Error writing SoA lifecycle log:', logError)
    })

  if (newStatus === 'under_review') {
    const apertura = await openApprovalRequest({
      organizationId: membership.organization_id,
      objectType: 'soa',
      objectId: membership.organization_id,
      requestedByProfileId: profile.id,
    })
    if ('error' in apertura || apertura.requestId === null) {
      await adminClient
        .from('organization_soa_metadata')
        .update({ lifecycle_status: fromStatus ?? 'draft' })
        .eq('organization_id', membership.organization_id)
      return { error: 'error' in apertura ? apertura.error : 'No se pudo abrir la solicitud de aprobación: no hay política aplicable.' }
    }
  }

  // Al abrir una revisión se aplican las AISIA aprobadas mientras la
  // Declaración no estaba en borrador (B08). Si estaba en el circuito, la
  // solicitud se retira.
  if (newStatus === 'draft') {
    await cancelLiveApprovalRequest('soa', membership.organization_id, 'Devuelta a borrador.')
    await syncAisiaSoaControls(adminClient, membership.organization_id)
    await syncOrgDocumentSoaEvidence(adminClient, membership.organization_id)
  }

  revalidatePath('/plantillas/soa-iso42001')
  return { success: true }
}

export async function analyzeSoAFromAisia() {
  const adminClient = createAdminFluxionClient()
  const fluxion = createFluxionClient()
  const { user, membership, onboardingCompleted } = await getAppAuthState()

  if (!user) redirect('/login')
  if (!membership || !onboardingCompleted) redirect('/onboarding')

  // 1. Get scope tags from metadata
  const { data: meta } = await adminClient
    .from('organization_soa_metadata')
    .select('scope_system_tags')
    .eq('organization_id', membership.organization_id)
    .maybeSingle()

  const scopeTags: string[] = (meta?.scope_system_tags as string[] | null) ?? []

  // 2. Fetch in-scope AI systems
  const { data: allSystems } = await fluxion
    .from('ai_systems')
    .select('id, name, tags')
    .eq('organization_id', membership.organization_id)

  const inScopeSystems = (allSystems ?? []).filter((s) => {
    if (scopeTags.length === 0) return true
    return ((s.tags as string[] | null) ?? []).some((t) => scopeTags.includes(t))
  })

  if (inScopeSystems.length === 0) {
    return { error: 'No hay sistemas en alcance. Define tags de alcance en la cabecera del SoA primero.' }
  }

  const inScopeIds = inScopeSystems.map((s) => s.id as string)

  // 3. AISIA del expediente (B15): la versión aprobada vigente de cada sistema.
  const { data: aisiaDocs } = await fluxion
    .from('documents')
    .select('id, ai_system_id')
    .eq('organization_id', membership.organization_id)
    .eq('template_key', 'aisia')
    .eq('status', 'approved')
    .in('ai_system_id', inScopeIds)

  if (!aisiaDocs || aisiaDocs.length === 0) {
    return { error: 'No hay evaluaciones AISIA aprobadas para los sistemas en alcance. Aprueba al menos una AISIA antes de usar esta función.' }
  }

  // 4. Build compact context per system
  const nameMap = new Map(inScopeSystems.map((s) => [s.id as string, s.name as string]))

  // Cada apartado del documento, con lo derivado y lo redactado.
  const documentContexts: string[] = []
  for (const d of aisiaDocs) {
    const composed = await composeDocument(d.id as string)
    if (!composed) continue
    const lines = composed.sections
      .filter((sec) => sec.kind === 'field' && (sec.derived || sec.manual))
      .map((sec) => `${sec.title}: ${[sec.derived, sec.manual].filter(Boolean).join('\n')}`)
    documentContexts.push([`SISTEMA: ${nameMap.get(d.ai_system_id as string) ?? '—'}`, ...lines].join('\n'))
  }

  const systemContexts = documentContexts.join('\n\n---\n\n')

  // 5. Build controls list
  const controlsList = ISO_42001_CONTROLS
    .map((c) => `${c.id} | ${c.title}: ${c.description}`)
    .join('\n')

  const systemPrompt = `Eres un experto certificado en ISO/IEC 42001:2023. Analiza los datos de evaluaciones AISIA de sistemas de IA y determina qué controles del Anexo A deben incluirse en la Declaración de Aplicabilidad (SoA).

Reglas:
1. Marca APPLICABLE si los sistemas requieren ese control según su perfil.
2. Proporciona una razón breve y específica basada en los datos (máx. 2 frases, español profesional).
3. Responde ÚNICAMENTE con un objeto JSON con clave "suggestions" que contiene un array.
4. Formato: {"suggestions":[{"control_code":"A.X.Y","applicable":true,"reason":"..."}]}
5. Incluye los ${ISO_42001_CONTROLS.length} controles sin omitir ninguno.`

  const userPrompt = `EVALUACIONES AISIA EN ALCANCE:\n\n${systemContexts}\n\n---\nCONTROLES ISO 42001 ANEXO A:\n\n${controlsList}\n\nGenera el JSON:`

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-5.4',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        max_completion_tokens: 4000,
      }),
    })

    const data = await response.json()
    if (data.error) {
      console.error('OpenAI Error:', data.error)
      return { error: 'Error en el motor de IA: ' + (data.error.message ?? 'Error desconocido') }
    }

    const raw = data.choices[0].message.content.trim()
    const parsed = JSON.parse(raw)
    const suggestions: { control_code: string; applicable: boolean; reason: string }[] =
      Array.isArray(parsed) ? parsed : (parsed.suggestions ?? [])

    return { suggestions, systemCount: documentContexts.length }
  } catch (err) {
    console.error('AISIA analysis error:', err)
    return { error: 'No se pudo completar el análisis. Inténtalo de nuevo.' }
  }
}

export async function applySoASuggestions(
  items: { id: string; isApplicable: boolean; justification: string | null }[]
) {
  const adminClient = createAdminFluxionClient()
  const { user, profile, membership, onboardingCompleted } = await getAppAuthState()

  if (!user) redirect('/login')
  if (!membership || !onboardingCompleted) redirect('/onboarding')
  if (items.length === 0) return { success: true }

  const bloqueo = await soaBlock(adminClient, membership.organization_id, profile)
  if (bloqueo) return { error: bloqueo }

  const results = await Promise.all(
    items.map((item) =>
      adminClient
        .from('organization_soa_controls')
        .update({ is_applicable: item.isApplicable, justification: item.justification })
        .eq('id', item.id)
        .eq('organization_id', membership.organization_id)
    )
  )

  const firstError = results.find((r) => r.error)
  if (firstError?.error) {
    console.error('Error applying suggestions:', firstError.error)
    return { error: 'No se pudieron aplicar todas las sugerencias.' }
  }

  revalidatePath('/plantillas/soa-iso42001')
  return { success: true }
}

export async function checkSoACompleteness() {
  const adminClient = createAdminFluxionClient()
  const { user, membership, onboardingCompleted } = await getAppAuthState()

  if (!user) redirect('/login')
  if (!membership || !onboardingCompleted) redirect('/onboarding')

  const { data, error } = await adminClient
    .from('organization_soa_controls')
    .select('control_code')
    .eq('organization_id', membership.organization_id)
    .eq('is_applicable', true)
    .or('justification.is.null,justification.eq.')

  if (error) {
    console.error('Error checking SoA completeness:', error)
    return { error: 'No se pudo verificar la completitud.' }
  }

  const missing = (data ?? []).map((r) => r.control_code as string)
  return { missing }
}

export async function getSoAHistory() {
  // adminClient filtrado por organización: soa_controls_log tiene RLS sin
  // políticas de lectura (igual que en getSoALifecycleLog).
  const adminClient = createAdminFluxionClient()
  const { user, membership, onboardingCompleted } = await getAppAuthState()

  if (!user) redirect('/login')
  if (!membership || !onboardingCompleted) redirect('/onboarding')

  const { data, error } = await adminClient
    .from('soa_controls_log')
    .select(`
      *,
      profiles:actor_user_id ( full_name, display_name )
    `)
    .eq('organization_id', membership.organization_id)
    .order('created_at', { ascending: false })
    .limit(50)

  if (error) {
    console.error('Error fetching SoA history:', error)
    return { error: 'No se pudo cargar el historial.' }
  }

  return { data: data || [] }
}

export async function getSoALifecycleLog() {
  const adminClient = createAdminFluxionClient()
  const { user, membership, onboardingCompleted } = await getAppAuthState()

  if (!user) redirect('/login')
  if (!membership || !onboardingCompleted) redirect('/onboarding')

  const { data, error } = await adminClient
    .from('soa_lifecycle_log')
    .select(`
      id,
      from_status,
      to_status,
      created_at,
      profiles:actor_user_id ( full_name, display_name )
    `)
    .eq('organization_id', membership.organization_id)
    .order('created_at', { ascending: false })
    .limit(30)

  if (error) {
    console.error('Error fetching SoA lifecycle log:', error)
    return { error: 'No se pudo cargar el historial del documento.' }
  }

  return { data: data || [] }
}

export async function suggestSoAJustification(input: {
  controlId: string
  linkedSystemIds: string[]
  isApplicable: boolean
}) {
  const fluxion = createFluxionClient()
  const { user, membership, onboardingCompleted } = await getAppAuthState()

  if (!user) redirect('/login')
  if (!membership || !onboardingCompleted) redirect('/onboarding')

  // 1. Get Control Title
  const control = ISO_42001_CONTROLS.find((c) => c.id === input.controlId)
  if (!control) return { error: 'Control no encontrado.' }

  // 2. Fetch Context: Linked Systems
  let systemsContext = ''
  if (input.linkedSystemIds.length > 0) {
    const { data: systems } = await fluxion
      .from('ai_systems')
      .select('name, description, intended_use')
      .in('id', input.linkedSystemIds)

    if (systems && systems.length > 0) {
      systemsContext = systems
        .map(
          (s) => `- Sistema: ${s.name}\n  Descripción: ${s.description || '—'}\n  Uso previsto: ${s.intended_use || '—'}`
        )
        .join('\n\n')
    }
  }

  // 3. Fetch Context: SoA Metadata (Scope)
  const { data: metadata } = await fluxion
    .from('organization_soa_metadata')
    .select('scope')
    .eq('organization_id', membership.organization_id)
    .single()

  const scope = metadata?.scope || 'No definido'

  // 4. Construct Prompt
  const promptGoal = input.isApplicable 
    ? 'redactar una JUTIFICACIÓN DE APLICABILIDAD' 
    : 'redactar una JUSTIFICACIÓN DE EXCLUSIÓN'

  const instructions = input.isApplicable
    ? 'Explica por qué este control es necesario basándote en los sistemas vinculados y el alcance.'
    : 'Explica por qué este control NO aplica. IMPORTANTE: Si consideras que el control DEBERÍA APLICAR debido a la naturaleza de los sistemas descritos, indícalo claramente como una advertencia experta al final de la justificación.'

  const systemPrompt = `Eres un experto en cumplimiento normativo de la ISO 42001 (Sistemas de Gestión de Inteligencia Artificial). 
Tu tarea es ${promptGoal} para un control en la Declaración de Aplicabilidad (SoA).

Reglas:
1. Sé directo, técnico y profesional.
2. ${instructions}
3. Responde solo con el texto de la justificación/exclusión, sin introducciones ni comentarios adicionales.
4. Máximo 4 frases.
5. Idioma: Español profesional.`

  const userPrompt = `CONTROL ISO 42001:
Código: ${control.id}
Título: ${control.title}

ESTADO ACTUAL: ${input.isApplicable ? 'APLICA' : 'NO APLICA (EXCLUIDO)'}

ALCANCE DE LA ORGANIZACIÓN:
${scope}

SISTEMAS DE IA VINCULADOS:
${systemsContext || 'No hay sistemas específicos vinculados.'}

Redacta la justificación:`

  // 5. Call OpenAI
  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
          body: JSON.stringify({
            model: 'gpt-5.4',
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPrompt },
            ],
            max_completion_tokens: 400,
          }),
    })

    const data = await response.json()
    
    if (data.error) {
      console.error('OpenAI Error:', data.error)
      return { error: 'Error en el motor de IA: ' + (data.error.message || 'Error desconocido') }
    }

    const suggestion = data.choices[0].message.content.trim()
    return { data: suggestion }
  } catch (err) {
    console.error('AI suggestion error:', err)
    return { error: 'No se pudo generar la sugerencia en este momento.' }
  }
}


