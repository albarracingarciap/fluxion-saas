import 'server-only'

import type { ClimateAssessment, ContextIssue, ContextRegistry, InterestedParty, PartyRequirement } from './context'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type FluxionClient = any
type Fila = Record<string, unknown>

const texto = (v: unknown) => (v as string | null) ?? ''
const seguimiento = (f: Fila) => ({
  createdAt: f.created_at as string,
  changedAt: f.changed_at as string,
  closedAt: (f.closed_at as string | null) ?? null,
  closedReason: (f.closed_reason as string | null) ?? null,
})

/**
 * Contexto y partes interesadas de la organización (C-06). Null si no se pudo
 * leer: un fallo no puede verse como un registro vacío.
 */
export async function loadContextRegistry(client: FluxionClient, organizationId: string): Promise<ContextRegistry | null> {
  const [issues, climate, parties, requirements] = await Promise.all([
    client.from('organization_context_issues')
      .select('id, kind, category, title, description, effect, owner_profile_id, review_date, closed_at, closed_reason, created_at, changed_at')
      .eq('organization_id', organizationId).order('created_at'),
    client.from('organization_climate_assessments')
      .select('relevant, justification, review_date, created_at, changed_at').eq('organization_id', organizationId).maybeSingle(),
    client.from('organization_interested_parties')
      .select('id, kind, party_type, name, notes, closed_at, closed_reason, created_at, changed_at')
      .eq('organization_id', organizationId).order('created_at'),
    client.from('organization_interested_party_requirements')
      .select('id, party_id, requirement, source, addressed, treatment, closed_at, closed_reason, created_at, changed_at')
      .eq('organization_id', organizationId).order('created_at'),
  ])
  for (const r of [issues, climate, parties, requirements]) {
    if (r.error) { console.error('[contexto] no se pudo leer:', r.error.message); return null }
  }
  const requisitos = (requirements.data ?? []) as Fila[]
  const c = climate.data as Fila | null
  return {
    issues: ((issues.data ?? []) as Fila[]).map((f): ContextIssue => ({
      id: f.id as string, kind: f.kind as ContextIssue['kind'], category: f.category as ContextIssue['category'],
      title: texto(f.title), description: texto(f.description), effect: texto(f.effect),
      ownerProfileId: (f.owner_profile_id as string | null) ?? null, reviewDate: f.review_date as string, ...seguimiento(f),
    })),
    climate: c && ({
      relevant: c.relevant as boolean, justification: texto(c.justification), reviewDate: c.review_date as string,
      createdAt: c.created_at as string, changedAt: c.changed_at as string,
    } satisfies ClimateAssessment),
    parties: ((parties.data ?? []) as Fila[]).map((f): InterestedParty => ({
      id: f.id as string, kind: f.kind as InterestedParty['kind'], type: f.party_type as InterestedParty['type'],
      name: texto(f.name), notes: texto(f.notes), ...seguimiento(f),
      requirements: requisitos.filter((q) => q.party_id === f.id).map((q): PartyRequirement => ({
        id: q.id as string, requirement: texto(q.requirement), source: q.source as PartyRequirement['source'],
        addressed: (q.addressed as boolean | null) ?? null, treatment: texto(q.treatment), ...seguimiento(q),
      })),
    })),
  }
}
