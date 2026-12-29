import 'server-only'

import { followsIso42001 } from './management-review'
import { isoJourney, type IsoFacts, type IsoJourney } from './journey'
import { loadSgaiFacts } from './management-system-server'
import type { SgaiFacts, SgaiStatus } from './management-system'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type FluxionClient = any

export type LoadedIsoJourney = {
  journey: IsoJourney
  facts: SgaiFacts
  soa: IsoFacts['soa']
  scopeText: string
  /** La organización sigue la norma: la declara como marco, tiene su comité o ya ha empezado. */
  active: boolean
}

const vacio = (v: unknown) => String(v ?? '').trim() === ''

/**
 * Lee lo registrado y calcula el recorrido. Null si alguna consulta falla: un
 * fallo no puede verse como «todo pendiente».
 */
export async function loadIsoJourney(fluxion: FluxionClient, organizationId: string): Promise<LoadedIsoJourney | null> {
  const [org, comites, metaR, controlesR, clausulasR, facts] = await Promise.all([
    fluxion.from('organizations').select('normative_modules').eq('id', organizationId).maybeSingle(),
    fluxion.from('committees').select('id').eq('organization_id', organizationId).eq('type', 'director_review').eq('is_active', true).limit(1),
    fluxion.from('organization_soa_metadata').select('scope, lifecycle_status, next_review_date').eq('organization_id', organizationId).maybeSingle(),
    fluxion.from('organization_soa_controls').select('is_applicable, justification').eq('organization_id', organizationId),
    fluxion.from('organization_obligations').select('obligation_code, status, due_date, owner_user_id').eq('organization_id', organizationId),
    loadSgaiFacts(fluxion, organizationId),
  ])
  for (const r of [org, comites, metaR, controlesR, clausulasR]) {
    if (r.error) { console.error('[iso] no se pudo calcular el recorrido:', r.error.message); return null }
  }

  const controles = (controlesR.data ?? []) as Array<{ is_applicable: boolean; justification: string | null }>
  const filas = (clausulasR.data ?? []) as Array<{ obligation_code: string; status: SgaiStatus; due_date: string | null; owner_user_id: string | null }>
  const aplicables = controles.filter((c) => c.is_applicable)
  const soa: IsoFacts['soa'] = {
    initialized: controles.length > 0,
    status: (metaR.data?.lifecycle_status as IsoFacts['soa']['status'] | null) ?? 'draft',
    applicable: aplicables.length,
    applicableUnjustified: aplicables.filter((c) => vacio(c.justification)).length,
    excludedUnjustified: controles.filter((c) => !c.is_applicable && vacio(c.justification)).length,
    nextReviewDate: (metaR.data?.next_review_date as string | null) ?? null,
  }
  const scopeText = String(metaR.data?.scope ?? '')
  const journey = isoJourney({
    scopeText,
    inScopeSystems: facts.inScopeSystems,
    soa,
    clauses: filas.map((c) => ({ code: c.obligation_code, status: c.status, dueDate: c.due_date, ownerUserId: c.owner_user_id })),
    lastManagementReviewAt: facts.lastManagementReviewAt,
  }, new Date().toISOString())

  return {
    journey, facts, soa, scopeText,
    active: controles.length > 0 || filas.length > 0
      || followsIso42001(org.data?.normative_modules as string[] | null, (comites.data ?? []).length > 0),
  }
}
