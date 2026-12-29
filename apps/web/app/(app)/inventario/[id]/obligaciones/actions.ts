'use server';

import { catalogCodeFromRef } from '@/lib/ai-act';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { insertAiSystemHistoryEvents } from '@/lib/ai-systems/history';
import { obligationProposal } from '@/lib/obligations/proposals';
import { excluirBrechas } from '@/lib/gaps/exclusion';
import { loadLinkedEvidenceFacts, loadProposalFacts } from '@/lib/obligations/proposal-facts';
import { createFluxionClient, createAdminFluxionClient } from '@/lib/supabase/fluxion';
import { createClient } from '@/lib/supabase/server';

type ResolveSystemObligationInput = {
  aiSystemId: string;
  obligationCode: string;
  obligationTitle: string;
  status: string;
  priority: string;
  notes?: string;
  resolutionNotes?: string;
  dueDate?: string;
  evidenceIds?: string[];
};

const VALID_STATUSES = new Set(['pending', 'in_progress', 'resolved', 'blocked', 'excluded']);
const OBLIGATION_LOOKUP_ERROR = 'No se pudo identificar la obligación: puede estar duplicada en este sistema. Avisa al Administrador.';
const VALID_PRIORITIES = new Set(['low', 'medium', 'high', 'critical']);

export async function resolveSystemObligation(input: ResolveSystemObligationInput) {
  const supabase = createClient();
  const fluxion = createFluxionClient();
  const adminFluxion = createAdminFluxionClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect('/login');
  }

  if (!input.aiSystemId || !input.obligationTitle?.trim() || !input.obligationCode?.trim()) {
    return { error: 'Faltan datos obligatorios para actualizar la obligación.' };
  }

  if (!VALID_STATUSES.has(input.status)) {
    return { error: 'El estado de la obligación no es válido.' };
  }

  if (!VALID_PRIORITIES.has(input.priority)) {
    return { error: 'La prioridad de la obligación no es válida.' };
  }

  const { data: membership, error: membershipError } = await fluxion
    .from('profiles')
    .select('organization_id')
    .eq('user_id', user.id)
    .single();

  if (membershipError || !membership) {
    return { error: 'No se encontró organización asociada al usuario.' };
  }

  const { data: system, error: systemError } = await fluxion
    .from('ai_systems')
    .select('id, name')
    .eq('organization_id', membership.organization_id)
    .eq('id', input.aiSystemId)
    .maybeSingle();

  if (systemError || !system) {
    return { error: 'No se pudo localizar el sistema al que pertenece la obligación.' };
  }

  const normalizedEvidenceIds = Array.from(new Set((input.evidenceIds ?? []).filter(Boolean)));

  if (normalizedEvidenceIds.length > 0) {
    const { data: evidences, error: evidenceError } = await fluxion
      .from('system_evidences')
      .select('id')
      .eq('organization_id', membership.organization_id)
      .eq('ai_system_id', input.aiSystemId)
      .in('id', normalizedEvidenceIds);

    if (evidenceError) {
      return { error: 'No se pudieron validar las evidencias seleccionadas.' };
    }

    if ((evidences ?? []).length !== normalizedEvidenceIds.length) {
      return { error: 'Alguna de las evidencias seleccionadas no pertenece a este sistema.' };
    }
  }

  // Solo la activa: las archivadas por una reclasificación conservan su código.
  const { data: existing, error: existingError } = await adminFluxion
    .from('system_obligations')
    .select('id, status')
    .eq('organization_id', membership.organization_id)
    .eq('ai_system_id', input.aiSystemId)
    .eq('source_framework', 'AI_ACT')
    .eq('obligation_code', input.obligationCode)
    .is('archived_at', null)
    .maybeSingle();
  // Sin saber cuál es la fila no se guarda: crearía otro duplicado (C-31).
  if (existingError) return { error: OBLIGATION_LOOKUP_ERROR };

  const now = new Date().toISOString();
  const obligationPayload = {
    ai_system_id: input.aiSystemId,
    organization_id: membership.organization_id,
    source_framework: 'AI_ACT',
    obligation_code: input.obligationCode.trim(),
    obligation_key: input.obligationCode.trim(),
    title: input.obligationTitle.trim(),
    description: `Obligación aplicable derivada de ${input.obligationTitle.trim()}.`,
    status: input.status,
    priority: input.priority,
    notes: input.notes?.trim() || null,
    resolution_notes: input.resolutionNotes?.trim() || null,
    due_date: input.dueDate || null,
    resolved_at: input.status === 'resolved' ? now : null,
    resolved_by: input.status === 'resolved' ? user.id : null,
  };

  let obligationId = existing?.id ?? null;

  if (existing?.id) {
    const { error } = await adminFluxion
      .from('system_obligations')
      .update(obligationPayload)
      .eq('id', existing.id)
      .eq('organization_id', membership.organization_id);

    if (error) {
      console.error('resolveSystemObligation update error:', error);
      return { error: error.message };
    }
  } else {
    const { data, error } = await adminFluxion
      .from('system_obligations')
      .insert(obligationPayload)
      .select('id')
      .single();

    if (error || !data) {
      console.error('resolveSystemObligation insert error:', error);
      return { error: error?.message ?? 'No se pudo crear la obligación.' };
    }

    obligationId = data.id;
  }

  if (!obligationId) {
    return { error: 'No se pudo resolver la obligación seleccionada.' };
  }

  await adminFluxion
    .from('system_obligation_evidences')
    .delete()
    .eq('obligation_id', obligationId);

  if (normalizedEvidenceIds.length > 0) {
    const relationPayload = normalizedEvidenceIds.map((evidenceId) => ({
      obligation_id: obligationId,
      evidence_id: evidenceId,
      linked_by: user.id,
    }));

    const { error } = await adminFluxion
      .from('system_obligation_evidences')
      .insert(relationPayload);

    if (error) {
      console.error('resolveSystemObligation relation error:', error);
      return { error: error.message };
    }
  }

  await insertAiSystemHistoryEvents(fluxion, [
    {
      ai_system_id: input.aiSystemId,
      organization_id: membership.organization_id,
      event_type: input.status === 'resolved' ? 'obligation_resolved' : 'obligation_status_changed',
      event_title: input.status === 'resolved' ? 'Obligación resuelta' : 'Obligación actualizada',
      event_summary:
        input.status === 'resolved'
          ? `La obligación ${input.obligationCode} se marcó como resuelta.`
          : `La obligación ${input.obligationCode} se actualizó a estado ${input.status}.`,
      payload: {
        obligation_id: obligationId,
        obligation_code: input.obligationCode,
        status: input.status,
        priority: input.priority,
        evidence_count: normalizedEvidenceIds.length,
      },
      actor_user_id: user.id,
    },
  ]);

  revalidatePath(`/inventario/${input.aiSystemId}`);

  return { success: true, id: obligationId };
}

export async function acceptSystemObligations(aiSystemId: string, obligations: { code: string; title: string }[]) {
  const supabase = createClient();
  const fluxion = createFluxionClient();
  const adminFluxion = createAdminFluxionClient();

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) redirect('/login');

  const { data: membership } = await fluxion
    .from('profiles')
    .select('organization_id')
    .eq('user_id', user.id)
    .single();

  if (!membership) return { error: 'No se encontró organización.' };

  const { data: system } = await fluxion
    .from('ai_systems')
    .select('id, name')
    .eq('organization_id', membership.organization_id)
    .eq('id', aiSystemId)
    .single();

  if (!system) return { error: 'No se encontró el sistema.' };

  const { data: existing, error: existingError } = await adminFluxion
    .from('system_obligations')
    .select('id, obligation_code, status')
    .eq('organization_id', membership.organization_id)
    .eq('ai_system_id', aiSystemId)
    .eq('source_framework', 'AI_ACT')
    .is('archived_at', null);

  // Sin saber cuáles existen no se guarda: crearía duplicados.
  if (existingError) return { error: 'No se pudieron comprobar las obligaciones del sistema.' };

  // Códigos del catálogo (B13a), no el texto de la cabecera.
  const pedidas = obligations.map(o => ({ ...o, code: catalogCodeFromRef(o.code) ?? o.code }));
  const codigos = new Set(pedidas.map(o => o.code));
  const existingCodes = new Set((existing ?? []).map(e => e.obligation_code));

  // Las que dejó la clasificación en «Sugerida» pasan a «Pendiente». Las que ya
  // tienen otro estado no se tocan.
  const sugeridas = (existing ?? []).filter(e => e.status === 'suggested' && codigos.has(e.obligation_code)).map(e => e.id);
  let aceptadas = 0;
  if (sugeridas.length > 0) {
    const { data: actualizadas, error } = await adminFluxion
      .from('system_obligations')
      .update({ status: 'pending' })
      .eq('organization_id', membership.organization_id)
      .eq('ai_system_id', aiSystemId)
      .eq('status', 'suggested')
      .in('id', sugeridas)
      .select('id');
    if (error) return { error: error.message };
    aceptadas = (actualizadas ?? []).length;
  }

  const toInsert = pedidas
    .filter(o => !existingCodes.has(o.code))
    .map(o => ({
      ai_system_id: aiSystemId,
      organization_id: membership.organization_id,
      source_framework: 'AI_ACT',
      obligation_code: o.code,
      obligation_key: o.code,
      title: o.title,
      description: `Obligación aplicable derivada de ${o.title}.`,
      status: 'pending',
      priority: 'medium',
    }));

  if (toInsert.length > 0) {
    const { error } = await adminFluxion.from('system_obligations').insert(toInsert);
    if (error) return { error: error.message };
  }

  const total = aceptadas + toInsert.length;
  if (total === 0) {
    revalidatePath(`/inventario/${aiSystemId}`);
    return { success: true, count: 0 };
  }

  await insertAiSystemHistoryEvents(fluxion, [
    {
      ai_system_id: aiSystemId,
      organization_id: membership.organization_id,
      event_type: 'obligations_accepted',
      event_title: 'Obligaciones aceptadas',
      event_summary: total === 1 ? 'Se ha aceptado 1 obligación para el sistema.' : `Se han aceptado ${total} obligaciones para el sistema.`,
      actor_user_id: user.id,
    },
  ]);

  revalidatePath(`/inventario/${aiSystemId}`);
  return { success: true, count: total };
}

export async function excludeSystemObligation(input: {
  aiSystemId: string;
  code: string;
  title: string;
  justification: string;
}) {
  const supabase = createClient();
  const fluxion = createFluxionClient();
  const adminFluxion = createAdminFluxionClient();

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) redirect('/login');

  const { data: membership } = await fluxion
    .from('profiles')
    .select('organization_id')
    .eq('user_id', user.id)
    .single();

  if (!membership) return { error: 'No se encontró organización.' };

  const { data: system } = await fluxion
    .from('ai_systems')
    .select('id, name')
    .eq('organization_id', membership.organization_id)
    .eq('id', input.aiSystemId)
    .single();

  if (!system) return { error: 'No se encontró el sistema.' };

  // Código del catálogo (B13a), no el texto de la cabecera.
  const code = catalogCodeFromRef(input.code) ?? input.code;

  const { data: existing, error: existingError } = await adminFluxion
    .from('system_obligations')
    .select('id')
    .eq('ai_system_id', input.aiSystemId)
    .eq('source_framework', 'AI_ACT')
    .eq('obligation_code', code)
    .is('archived_at', null)
    .maybeSingle();
  if (existingError) return { error: OBLIGATION_LOOKUP_ERROR };

  // Excluir una obligación es excluir su «Obligación sin cubrir» (F-14, B17d):
  // pasa por la misma regla y, si una política lo pide, por aprobación (DP-07).
  let obligationId = existing?.id as string | undefined;
  if (!obligationId) {
    const { data: creada, error } = await adminFluxion
      .from('system_obligations')
      .insert({
        ai_system_id: input.aiSystemId,
        organization_id: membership.organization_id,
        source_framework: 'AI_ACT',
        obligation_code: code,
        obligation_key: code,
        title: input.title,
        description: `Obligación aplicable derivada de ${input.title}.`,
        status: 'pending',
        priority: 'medium',
      })
      .select('id')
      .single();
    if (error || !creada) return { error: error?.message ?? 'No se pudo registrar la obligación.' };
    obligationId = creada.id as string;
  }

  const { data: perfil } = await fluxion
    .from('profiles').select('id').eq('user_id', user.id).eq('organization_id', membership.organization_id).maybeSingle();

  const result = await excluirBrechas({
    fluxion,
    organizationId: membership.organization_id,
    profileId: perfil?.id ?? null,
    gaps: [{ gapKey: `normativo:${obligationId}`, gapLayer: 'normativo', gapSourceId: obligationId, gapTitle: `${code} — ${input.title}` }],
    disposition: 'not_applicable',
    rationale: input.justification,
    expiresAt: null,
    actorUserId: user.id,
  });
  if ('error' in result) return result;

  revalidatePath(`/inventario/${input.aiSystemId}`);
  revalidatePath('/gaps');
  return { success: true, pending: result.pending > 0 };
}

/**
 * Acepta la propuesta de estado de una obligación (B17c): se vuelve a calcular
 * en el servidor con los hechos del sistema y, si sigue en pie, la obligación
 * queda resuelta con el motivo en sus notas de resolución.
 */
export async function acceptObligationProposal(input: { aiSystemId: string; obligationId: string }) {
  const supabase = createClient();
  const fluxion = createFluxionClient();
  const adminFluxion = createAdminFluxionClient();

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) redirect('/login');

  const { data: membership } = await fluxion
    .from('profiles').select('organization_id').eq('user_id', user.id).single();
  if (!membership) return { error: 'No se encontró organización asociada al usuario.' };

  const { data: obligation } = await fluxion
    .from('system_obligations')
    .select('id, ai_system_id, obligation_code, status, resolution_notes')
    .eq('organization_id', membership.organization_id)
    .eq('ai_system_id', input.aiSystemId)
    .eq('id', input.obligationId)
    .maybeSingle();
  if (!obligation) return { error: 'No se encontró la obligación.' };

  const facts = await loadProposalFacts(fluxion, input.aiSystemId);
  const linked = await loadLinkedEvidenceFacts(fluxion, [obligation.id]);
  const proposal = obligationProposal(obligation.obligation_code, obligation.status, facts, linked[obligation.id] ?? []);
  if (!proposal) return { error: 'La propuesta ya no está vigente: revisa la obligación y resuélvela a mano si procede.' };

  const notas = [obligation.resolution_notes?.trim(), `Propuesta aceptada: ${proposal.reason}`].filter(Boolean).join('\n');
  const { error } = await adminFluxion
    .from('system_obligations')
    .update({ status: 'resolved', resolution_notes: notas, resolved_at: new Date().toISOString(), resolved_by: user.id })
    .eq('id', obligation.id)
    .eq('organization_id', membership.organization_id);
  if (error) return { error: error.message };

  await insertAiSystemHistoryEvents(fluxion, [{
    ai_system_id: input.aiSystemId,
    organization_id: membership.organization_id,
    event_type: 'obligation_resolved',
    event_title: 'Obligación resuelta',
    event_summary: `La obligación ${obligation.obligation_code} se resolvió aceptando su propuesta: ${proposal.reason}`,
    payload: { obligation_id: obligation.id, obligation_code: obligation.obligation_code, status: 'resolved', proposal: proposal.reason },
    actor_user_id: user.id,
  }]);

  revalidatePath(`/inventario/${input.aiSystemId}`);
  return { success: true };
}
