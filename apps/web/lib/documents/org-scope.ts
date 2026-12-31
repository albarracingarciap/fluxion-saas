/**
 * Documento de alcance del sistema de gestión (C-07; ISO/IEC 42001, §4.3): los
 * apartados que pone la aplicación y si los sistemas han cambiado desde que se
 * aprobó.
 *
 * En borrador esos apartados se recomponen en cada lectura. Al enviar el
 * documento a aprobación se congelan en `documents.frozen_data`, y la base de
 * datos no deja cambiarlos después (migración 20261231100000).
 *
 * Módulo puro.
 */

import { KIND_LABEL, PARTY_TYPES, type ContextRegistry } from '../iso/context'

export const SCOPE_DOC_KEY = 'aims_scope'
export const SCOPE_DOC_HREF = `/plantillas/sgai-iso42001/documentos/${SCOPE_DOC_KEY}`

/** Apartado en el que se copia, al empezar, el texto de alcance de la Declaración. */
export const SCOPE_TEXT_REF = 'ALC.1.1'

export type ScopeSystem = { id: string; name: string }

/** Un dato con nombre, para decir después cuál ha cambiado (C-09). */
export type FrozenItem = { id: string; label: string; detail: string }

export type FrozenDocumentData = {
  frozen_at: string
  /** Texto de cada apartado que pone la aplicación; null si no había datos. */
  sections: Record<string, string | null>
  /** Solo en el documento de alcance; vacío en los demás. */
  systems: ScopeSystem[]
  /** Descripción del sistema de gestión (C-09): comités, funciones y políticas. */
  items?: Record<string, FrozenItem[]>
  /** Descripción del sistema de gestión: había algún sistema de alto riesgo del que la organización es proveedora. */
  quality_system?: boolean
}

/**
 * Sistemas dentro del alcance: los que llevan alguna de sus etiquetas (sin
 * etiquetas, todos), sin contar los retirados.
 */
export function systemsInScope<T extends { tags: string[] | null; status: string | null }>(systems: readonly T[], tags: readonly string[]): T[] {
  return systems.filter((s) => s.status !== 'retirado' && (tags.length === 0 || (s.tags ?? []).some((t) => tags.includes(t))))
}

const lineas = (l: readonly string[]) => l.map((x) => `- ${x}`)
/** Un solo renglón: los textos del registro pueden llevar saltos. */
const plano = (t: string) => t.replace(/\s+/g, ' ').trim()

export function scopeSystemsText(systems: readonly ScopeSystem[], tags: readonly string[]): string | null {
  if (systems.length === 0) return null
  return [
    `${systems.length} ${systems.length === 1 ? 'sistema de IA' : 'sistemas de IA'}:`,
    ...lineas(systems.map((s) => s.name)),
    tags.length > 0 ? `Criterio: sistemas no retirados con alguna de las etiquetas ${tags.join(', ')}.` : 'Criterio: todos los sistemas no retirados del inventario.',
  ].join('\n')
}

export function contextIssuesText(r: ContextRegistry): string | null {
  const vigentes = r.issues.filter((i) => i.closedAt === null)
  const clima = r.climate && `Cambio climático: ${r.climate.relevant ? 'pertinente' : 'no pertinente'}. ${plano(r.climate.justification)}`
  if (vigentes.length === 0 && !clima) return null
  return [
    ...(['external', 'internal'] as const).flatMap((k) => {
      const l = vigentes.filter((i) => i.kind === k)
      return l.length === 0 ? [] : [`Cuestiones ${KIND_LABEL[k].toLowerCase()}s:`, ...lineas(l.map((i) => `${plano(i.title)}. ${plano(i.effect)}`))]
    }),
    ...(clima ? [clima] : []),
  ].join('\n')
}

export function interestedPartiesText(r: ContextRegistry): string | null {
  const vigentes = r.parties.filter((p) => p.closedAt === null)
  if (vigentes.length === 0) return null
  return vigentes.flatMap((p) => {
    const requisitos = p.requirements.filter((q) => q.closedAt === null)
    return [
      `${plano(p.name)} (${PARTY_TYPES[p.type]}, ${KIND_LABEL[p.kind].toLowerCase()})${requisitos.length === 0 ? ': sin requisitos registrados.' : ':'}`,
      ...lineas(requisitos.map((q) =>
        `${plano(q.requirement)} (${q.addressed === null ? 'sin decidir si se atiende' : q.addressed ? 'se atiende' : 'no se atiende'})`)),
    ]
  }).join('\n')
}

/** Los tres apartados que pone la aplicación, por su referencia en la plantilla. */
export function scopeDocumentData(input: {
  systems: readonly ScopeSystem[]
  tags: readonly string[]
  context: ContextRegistry
  now: string
}): FrozenDocumentData {
  const systems = input.systems.map(({ id, name }) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name, 'es'))
  return {
    frozen_at: input.now,
    sections: {
      'ALC.1.4': scopeSystemsText(systems, input.tags),
      'ALC.2.1': contextIssuesText(input.context),
      'ALC.2.2': interestedPartiesText(input.context),
    },
    systems,
  }
}

export type ScopeChange = { added: string[]; removed: string[] }

/** Sistemas que han entrado o salido del alcance; null si son los mismos. Un cambio de nombre no cuenta. */
export function scopeChange(documented: readonly ScopeSystem[], now: readonly ScopeSystem[]): ScopeChange | null {
  const fuera = (a: readonly ScopeSystem[], b: readonly ScopeSystem[]) => {
    const ids = new Set(b.map((s) => s.id))
    return a.filter((s) => !ids.has(s.id)).map((s) => s.name)
  }
  const added = fuera(now, documented)
  const removed = fuera(documented, now)
  return added.length + removed.length > 0 ? { added, removed } : null
}

/** «Entran: A, B. Salen: C.» */
export function scopeChangeText(c: ScopeChange): string {
  return [
    c.added.length > 0 && `${c.added.length === 1 ? 'Entra' : 'Entran'}: ${c.added.join(', ')}.`,
    c.removed.length > 0 && `${c.removed.length === 1 ? 'Sale' : 'Salen'}: ${c.removed.join(', ')}.`,
  ].filter(Boolean).join(' ')
}

/** Documento de alcance aprobado, con su PDF como evidencia válida. */
export type ScopeDocumentFact = {
  version: number
  approvedAt: string
  /** AAAA-MM-DD; null si la plantilla no tiene vigencia. */
  reviewDue: string | null
  /** Los sistemas con los que se aprobó. */
  systems: ScopeSystem[]
}
