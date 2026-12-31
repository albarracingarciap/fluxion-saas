import 'server-only'

import { hasAnyRole } from '@/lib/auth/roles'
import { applicabilityFacts } from './applicability'
import type { FrozenDocumentData } from './org-scope'
import { systemDocumentData, type SystemDocPolicy } from './org-system'
import { PROCEDURE_KEY } from './org-procedures'
import { ORG_TEMPLATE_KEYS } from './templates'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type FluxionClient = any

type Perfil = { id: string; full_name: string | null; role: string | null; roles: string[] | null; is_active: boolean | null }
type Miembro = { committee_id: string; profile_id: string | null; external_name: string | null; committee_role: string }

/** Lo que la aplicación pone en la descripción del sistema de gestión, con los datos de ahora. Null si algo no se pudo leer. */
export async function loadSystemDocumentData(client: FluxionClient, organizationId: string): Promise<FrozenDocumentData | null> {
  const de = (tabla: string, columnas: string) => client.from(tabla).select(columnas).eq('organization_id', organizationId)
  const [comites, miembros, perfiles, funciones, politicas, documentos, sistemas] = await Promise.all([
    de('committees', 'id, name, type, cadence_months, quorum').eq('is_active', true),
    de('committee_members', 'committee_id, profile_id, external_name, committee_role').eq('is_active', true),
    de('profiles', 'id, full_name, role, roles, is_active'),
    de('governance_designations', 'function, profile_id'),
    de('approval_policies', 'id, name, object_type, conditions, approval_policy_steps(position, approver_type, approver_ref, quorum, fallback_role, kind, condition)').eq('is_active', true),
    de('documents', 'template_key, title, version, approved_at').eq('status', 'approved').is('ai_system_id', null).in('template_key', [...ORG_TEMPLATE_KEYS]),
    de('ai_systems', 'status, value_chain_roles, aiact_result, aiact_risk_level, aiact_inputs'),
  ])
  const fallo = [comites, miembros, perfiles, funciones, politicas, documentos, sistemas].find((r) => r.error)?.error
  if (fallo) { console.error('[descripción del sistema] no se pudo leer:', fallo.message); return null }

  const activos = ((perfiles.data ?? []) as Perfil[]).filter((p) => p.is_active !== false)
  const nombre = (p: Perfil) => p.full_name?.trim() || 'Usuario'
  const people = new Map(activos.map((p) => [p.id, nombre(p)]))
  // Quien ya no está activo no cuenta como miembro del comité.
  const delComite = (id: string) => ((miembros.data ?? []) as Miembro[])
    .filter((m) => m.committee_id === id && (m.profile_id === null || people.has(m.profile_id)))
    .map((m) => ({ name: (m.profile_id ? people.get(m.profile_id) : m.external_name?.trim()) || 'Miembro externo', committee_role: m.committee_role }))

  return systemDocumentData({
    committees: ((comites.data ?? []) as Array<{ id: string; name: string; type: string; cadence_months: number | null; quorum: number | null }>)
      .map((c) => ({ id: c.id, name: c.name, type: c.type, cadenceMonths: c.cadence_months, quorum: c.quorum, members: delComite(c.id) })),
    sgaiManagers: activos.filter((p) => hasAnyRole(p, ['sgai_manager'])).map(nombre),
    functions: new Map(((funciones.data ?? []) as Array<{ function: string; profile_id: string }>)
      .flatMap((d) => { const n = people.get(d.profile_id); return n ? [[d.function, n] as const] : [] })),
    policies: ((politicas.data ?? []) as Array<Omit<SystemDocPolicy, 'steps'> & { approval_policy_steps: SystemDocPolicy['steps'] | null }>)
      .map(({ approval_policy_steps, ...p }) => ({ ...p, steps: approval_policy_steps ?? [] })),
    people,
    documents: ((documentos.data ?? []) as Array<{ template_key: string; title: string; version: number | null; approved_at: string | null }>)
      .flatMap((d) => d.approved_at ? [{ template_key: d.template_key, name: d.template_key === PROCEDURE_KEY ? d.title : undefined, version: d.version ?? 1, approved_at: d.approved_at }] : []),
    highRiskProvider: ((sistemas.data ?? []) as Array<Record<string, unknown>>).some((s) => {
      const f = applicabilityFacts(s)
      return s.status !== 'retirado' && f.level === 'high' && f.valueChainRoles.includes('provider')
    }),
    now: new Date().toISOString(),
  })
}
