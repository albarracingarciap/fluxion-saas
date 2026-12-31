/**
 * Contexto de la organización y partes interesadas (C-06; ISO/IEC 42001, §4.1
 * y §4.2).
 *
 * Cuestiones externas e internas, valoración del cambio climático y partes
 * interesadas con sus requisitos. Nada se borra: se cierra con motivo, para que
 * la revisión por la dirección (§9.3) pueda decir qué ha cambiado. Las fechas de
 * alta, cambio y cierre las pone la base de datos (`trg_context_registry`,
 * migración 20261231090000).
 *
 * Las sugerencias son textos propios y genéricos: orientan, y nada se guarda
 * hasta que una persona lo añade.
 *
 * Módulo puro.
 */

import { reviewDueOn } from '../documents/org-documents'

export const CONTEXT_HREF = '/plantillas/sgai-iso42001/contexto'
export const PARTIES_HREF = `${CONTEXT_HREF}?tab=partes`

/** Meses entre revisiones del contexto, por defecto. */
export const CONTEXT_REVIEW_MONTHS = 12

export const defaultReviewDate = (nowIso: string) => reviewDueOn(nowIso, CONTEXT_REVIEW_MONTHS)

export type Kind = 'external' | 'internal'
export const KIND_LABEL: Record<Kind, string> = { external: 'Externa', internal: 'Interna' }

export const ISSUE_CATEGORIES = {
  legal: { label: 'Legal y regulatoria', kinds: ['external'] },
  market: { label: 'Mercado y competencia', kinds: ['external'] },
  social: { label: 'Social', kinds: ['external'] },
  economic: { label: 'Económica', kinds: ['external'] },
  technology: { label: 'Tecnología', kinds: ['external', 'internal'] },
  governance: { label: 'Gobierno y organización', kinds: ['internal'] },
  people: { label: 'Personas y competencias', kinds: ['internal'] },
  resources: { label: 'Recursos', kinds: ['internal'] },
  culture: { label: 'Cultura y valores', kinds: ['internal'] },
} as const satisfies Record<string, { label: string; kinds: readonly Kind[] }>
export type IssueCategory = keyof typeof ISSUE_CATEGORIES

export const categoriesOf = (kind: Kind) => (Object.keys(ISSUE_CATEGORIES) as IssueCategory[])
  .filter((c) => (ISSUE_CATEGORIES[c].kinds as readonly Kind[]).includes(kind))

export const PARTY_TYPES = {
  customer: 'Clientes', affected: 'Personas afectadas', regulator: 'Autoridades y reguladores', provider: 'Proveedores',
  partner: 'Socios y colaboradores', worker: 'Personal', management: 'Dirección y propiedad', other: 'Otra',
} as const
export type PartyType = keyof typeof PARTY_TYPES

export const REQUIREMENT_SOURCES = {
  legal: 'Ley o regulación', contract: 'Contrato o acuerdo', expectation: 'Expectativa', internal: 'Política interna',
} as const
export type RequirementSource = keyof typeof REQUIREMENT_SOURCES

/** Lo común a todo lo que se registra. `changedAt`: último cambio de contenido. */
type Tracked = { createdAt: string; changedAt: string; closedAt: string | null; closedReason: string | null }

export type ContextIssue = Tracked & {
  id: string
  kind: Kind
  category: IssueCategory
  title: string
  description: string
  effect: string
  ownerProfileId: string | null
  /** AAAA-MM-DD. */
  reviewDate: string
}

export type ClimateAssessment = { relevant: boolean; justification: string; reviewDate: string; createdAt: string; changedAt: string }

export type PartyRequirement = Tracked & {
  id: string
  requirement: string
  source: RequirementSource
  /** Null: sin decidir si se atiende. */
  addressed: boolean | null
  /** Cómo se atiende o por qué no. */
  treatment: string
}

export type InterestedParty = Tracked & {
  id: string
  kind: Kind
  type: PartyType
  name: string
  notes: string
  requirements: PartyRequirement[]
}

export type ContextRegistry = { issues: ContextIssue[]; climate: ClimateAssessment | null; parties: InterestedParty[] }

// ── Comprobaciones al guardar ───────────────────────────────────────────────

const vacio = (t: string) => t.trim() === ''
const esFecha = (d: string) => /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d)) && new Date(d).toISOString().slice(0, 10) === d

export type IssueInput = Pick<ContextIssue, 'kind' | 'category' | 'title' | 'description' | 'effect' | 'ownerProfileId' | 'reviewDate'>
export type ClimateInput = Pick<ClimateAssessment, 'relevant' | 'justification' | 'reviewDate'>
export type PartyInput = Pick<InterestedParty, 'kind' | 'type' | 'name' | 'notes'>
export type RequirementInput = Pick<PartyRequirement, 'requirement' | 'source' | 'addressed' | 'treatment'>

/** Qué falta para guardar; null si está bien. */
export function issueError(i: IssueInput): string | null {
  if (!(i.kind in KIND_LABEL)) return 'Indica si la cuestión es externa o interna.'
  if (!categoriesOf(i.kind).includes(i.category)) return 'Elige una categoría.'
  if (vacio(i.title)) return 'Escribe la cuestión.'
  if (vacio(i.effect)) return 'Explica cómo afecta al sistema de gestión.'
  if (!esFecha(i.reviewDate)) return 'Indica la fecha de la próxima revisión.'
  return null
}

export function climateError(c: ClimateInput): string | null {
  if (typeof c.relevant !== 'boolean') return 'Indica si el cambio climático es pertinente.'
  if (vacio(c.justification)) return 'Justifica la valoración, también si no es pertinente.'
  if (!esFecha(c.reviewDate)) return 'Indica la fecha de la próxima revisión.'
  return null
}

export function partyError(p: PartyInput): string | null {
  if (!(p.kind in KIND_LABEL)) return 'Indica si la parte es externa o interna.'
  if (!(p.type in PARTY_TYPES)) return 'Elige un tipo.'
  if (vacio(p.name)) return 'Escribe el nombre de la parte interesada.'
  return null
}

export function requirementError(r: RequirementInput): string | null {
  if (vacio(r.requirement)) return 'Escribe el requisito.'
  if (!(r.source in REQUIREMENT_SOURCES)) return 'Indica de dónde viene el requisito.'
  if (r.addressed !== null && vacio(r.treatment)) return r.addressed ? 'Explica cómo se atiende.' : 'Explica por qué no se atiende.'
  return null
}

// ── Propuestas de §4.1 y §4.2 ───────────────────────────────────────────────

export type ContextFacts = {
  externalIssues: number
  internalIssues: number
  climate: boolean | null
  /** Cuestiones vigentes y valoración del clima con la revisión vencida. */
  overdue: number
  parties: number
  requirements: number
  partiesWithoutRequirements: number
  undecidedRequirements: number
}

const vigentes = <T extends Tracked>(l: readonly T[]) => l.filter((x) => x.closedAt === null)

export const isOverdue = (reviewDate: string, today: string) => reviewDate < today

export function contextFacts(r: ContextRegistry, today: string): ContextFacts {
  const issues = vigentes(r.issues)
  const parties = vigentes(r.parties)
  const requisitos = parties.map((p) => vigentes(p.requirements))
  return {
    externalIssues: issues.filter((i) => i.kind === 'external').length,
    internalIssues: issues.filter((i) => i.kind === 'internal').length,
    climate: r.climate?.relevant ?? null,
    overdue: issues.filter((i) => isOverdue(i.reviewDate, today)).length + (r.climate && isOverdue(r.climate.reviewDate, today) ? 1 : 0),
    parties: parties.length,
    requirements: requisitos.flat().length,
    partiesWithoutRequirements: requisitos.filter((l) => l.length === 0).length,
    undecidedRequirements: requisitos.flat().filter((q) => q.addressed === null).length,
  }
}

const n = (k: number, uno: string, varios: string) => `${k} ${k === 1 ? uno : varios}`

/** Lo que falta para proponer §4.1 y §4.2. */
export function contextPending(f: ContextFacts): { issues: string[]; parties: string[] } {
  return {
    issues: [
      f.externalIssues === 0 && 'registrar al menos una cuestión externa',
      f.internalIssues === 0 && 'registrar al menos una cuestión interna',
      f.climate === null && 'valorar el cambio climático',
      f.overdue > 0 && `hacer ${n(f.overdue, 'revisión vencida', 'revisiones vencidas')}`,
    ].filter((x): x is string => x !== false),
    parties: [
      f.parties === 0 && 'registrar al menos una parte interesada',
      f.partiesWithoutRequirements > 0 && `añadir requisitos a ${n(f.partiesWithoutRequirements, 'parte interesada', 'partes interesadas')}`,
      f.undecidedRequirements > 0 && `decidir si se ${f.undecidedRequirements === 1 ? 'atiende 1 requisito' : `atienden ${f.undecidedRequirements} requisitos`}`,
    ].filter((x): x is string => x !== false),
  }
}

/** Motivo de la propuesta «Resuelta»; null si falta algo. */
export function contextProposalReason(code: 'ISO42001-4.1' | 'ISO42001-4.2', f: ContextFacts): string | null {
  const falta = contextPending(f)
  if (code === 'ISO42001-4.1') {
    return falta.issues.length > 0 ? null
      : `Contexto registrado: ${n(f.externalIssues, 'cuestión externa', 'cuestiones externas')} y ${n(f.internalIssues, 'interna', 'internas')}, y el cambio climático valorado como ${f.climate ? 'pertinente' : 'no pertinente'}. Ninguna revisión vencida.`
  }
  return falta.parties.length > 0 ? null
    : `${n(f.parties, 'parte interesada registrada', 'partes interesadas registradas')}, con ${n(f.requirements, 'requisito', 'requisitos')} y la decisión de si se ${f.requirements === 1 ? 'atiende' : 'atienden'}.`
}

// ── Cambios para la revisión por la dirección ───────────────────────────────

export type Changes = { added: string[]; modified: string[]; closed: string[] }
export type ContextChanges = {
  issues: Changes & { current: number }
  parties: Changes & { current: number }
  climate: { relevant: boolean; changed: boolean } | null
}

const cambios = <T extends Tracked>(l: readonly T[], desde: string, nombre: (x: T) => string, modificada: (x: T) => boolean): Changes => {
  const t = Date.parse(desde)
  const tras = (iso: string | null) => iso !== null && Date.parse(iso) >= t
  return {
    added: l.filter((x) => x.closedAt === null && tras(x.createdAt)).map(nombre),
    modified: l.filter((x) => x.closedAt === null && !tras(x.createdAt) && modificada(x)).map(nombre),
    closed: l.filter((x) => tras(x.closedAt)).map(nombre),
  }
}

/** Lo añadido, modificado y cerrado desde `since`. Un cambio en un requisito cuenta como cambio de su parte. */
export function contextChanges(r: ContextRegistry, since: string): ContextChanges {
  const t = Date.parse(since)
  const tras = (iso: string | null) => iso !== null && Date.parse(iso) >= t
  return {
    issues: { ...cambios(r.issues, since, (i) => i.title, (i) => tras(i.changedAt)), current: vigentes(r.issues).length },
    parties: {
      ...cambios(r.parties, since, (p) => p.name, (p) => tras(p.changedAt) || p.requirements.some((q) => tras(q.changedAt) || tras(q.closedAt))),
      current: vigentes(r.parties).length,
    },
    climate: r.climate && { relevant: r.climate.relevant, changed: tras(r.climate.changedAt) },
  }
}

const MAX_NOMBRES = 5
const lista = (rotulo: string, l: readonly string[]) => l.length === 0 ? []
  : [`${rotulo} (${l.length}): ${l.slice(0, MAX_NOMBRES).join('; ')}${l.length > MAX_NOMBRES ? ` y ${l.length - MAX_NOMBRES} más` : ''}.`]

/** Líneas de un punto del orden del día. `desde`: «desde la revisión del …» o «sin revisión anterior». */
export function changesSummary(what: 'issues' | 'parties', c: ContextChanges, desde: string): string[] {
  const k = c[what]
  const nombre = what === 'issues' ? n(k.current, 'cuestión vigente', 'cuestiones vigentes') : n(k.current, 'parte interesada vigente', 'partes interesadas vigentes')
  const detalle = [...lista('Nuevas', k.added), ...lista('Modificadas', k.modified), ...lista('Cerradas', k.closed)]
  const lineas = [`${nombre} en ISO 42001 › Contexto. ${detalle.length > 0 ? `Cambios ${desde}:` : `Sin cambios ${desde}.`}`, ...detalle]
  if (what === 'issues') {
    lineas.push(c.climate
      ? `Cambio climático: ${c.climate.relevant ? 'pertinente' : 'no pertinente'}${c.climate.changed ? ' (valorado o modificado en este periodo)' : ''}.`
      : 'Cambio climático: sin valorar.')
  }
  return lineas
}

// ── Sugerencias ─────────────────────────────────────────────────────────────

export type OrgProfile = { sector: string | null; size: string | null; geography: readonly string[]; modules: readonly string[] }
export type IssueSuggestion = Pick<ContextIssue, 'kind' | 'category' | 'title' | 'effect'>
export type PartySuggestion = Pick<InterestedParty, 'kind' | 'type' | 'name'> & { requirement: string; source: RequirementSource }

const norma = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase()
/** Lo ya registrado no se vuelve a sugerir, tampoco si se cerró. */
const sinRegistrar = <T>(l: T[], nombre: (x: T) => string, registrados: readonly string[]) => {
  const ya = new Set(registrados.map(norma))
  return l.filter((x) => !ya.has(norma(nombre(x))))
}

const PEQUENAS = ['micro', 'small']

export function issueSuggestions(p: OrgProfile, registered: readonly string[]): IssueSuggestion[] {
  const tiene = (m: string) => p.modules.includes(m)
  const l: IssueSuggestion[] = [
    { kind: 'external', category: 'legal', title: 'Regulación de la inteligencia artificial', effect: 'Determina qué sistemas se pueden usar, qué obligaciones tiene cada uno y qué hay que documentar.' },
  ]
  if (tiene('RGPD')) l.push({ kind: 'external', category: 'legal', title: 'Protección de datos personales', effect: 'Condiciona qué datos pueden tratar los sistemas de IA y con qué garantías.' })
  if (tiene('DORA')) l.push({ kind: 'external', category: 'legal', title: 'Resiliencia operativa digital del sector financiero', effect: 'Exige controlar los riesgos tecnológicos y a los proveedores de los que dependen los sistemas de IA.' })
  if (tiene('ENS')) l.push({ kind: 'external', category: 'legal', title: 'Requisitos de seguridad del sector público', effect: 'Fija las medidas de seguridad que deben cumplir los sistemas de IA y su información.' })
  if (tiene('MDR/IVDR')) l.push({ kind: 'external', category: 'legal', title: 'Regulación de productos sanitarios', effect: 'Los sistemas de IA que forman parte de un producto sanitario tienen requisitos propios.' })
  if (p.geography.length > 1) l.push({ kind: 'external', category: 'legal', title: 'Actividad en varios países de la UE', effect: 'Puede haber autoridades y requisitos nacionales distintos para un mismo sistema de IA.' })
  l.push(
    { kind: 'external', category: 'technology', title: 'Evolución rápida de la tecnología de IA', effect: 'Obliga a revisar con frecuencia los riesgos y los controles de los sistemas en uso.' },
    { kind: 'external', category: 'social', title: 'Confianza de clientes y sociedad en el uso de la IA', effect: 'Un uso poco transparente o injusto puede dañar la reputación y la relación con los clientes.' },
    { kind: 'external', category: 'market', title: 'Dependencia de proveedores de modelos y servicios de IA', effect: 'Un cambio del proveedor puede afectar al funcionamiento, al coste o al cumplimiento de los sistemas.' },
    { kind: 'internal', category: 'governance', title: 'Reparto de responsabilidades sobre la IA', effect: 'Sin responsables claros, las decisiones y los riesgos de cada sistema quedan sin atender.' },
    { kind: 'internal', category: 'people', title: 'Conocimientos de IA del personal', effect: 'Condiciona el uso correcto de los sistemas y la calidad de la supervisión humana.' },
    p.size !== null && PEQUENAS.includes(p.size)
      ? { kind: 'internal', category: 'resources', title: 'Equipo reducido para gestionar la IA', effect: 'Una misma persona acumula funciones: hay que priorizar y cuidar la independencia de las revisiones.' }
      : { kind: 'internal', category: 'resources', title: 'Recursos dedicados al sistema de gestión', effect: 'Limitan cuántos sistemas se pueden evaluar, tratar y revisar en plazo.' },
    { kind: 'internal', category: 'technology', title: 'Uso de herramientas de IA sin registrar', effect: 'Lo que no está en el inventario no se evalúa ni se controla.' },
  )
  return sinRegistrar(l, (i) => i.title, registered)
}

const AUTORIDAD_SECTOR: Record<string, string> = {
  'Banca y Finanzas': 'Supervisor financiero', Seguros: 'Supervisor de seguros', Salud: 'Autoridad sanitaria', Telecomunicaciones: 'Regulador de telecomunicaciones',
}
const DESTINATARIOS: Record<string, string> = { 'Sector Publico': 'Ciudadanía', Salud: 'Pacientes', 'Educacion y e-Learning': 'Alumnado y familias' }

export function partySuggestions(p: OrgProfile, registered: readonly string[]): PartySuggestion[] {
  const l: PartySuggestion[] = [
    { kind: 'external', type: 'customer', name: DESTINATARIOS[p.sector ?? ''] ?? 'Clientes', requirement: 'Saber cuándo interviene la IA en el servicio que reciben y a quién dirigirse', source: 'expectation' },
    { kind: 'external', type: 'affected', name: 'Personas afectadas por las decisiones de la IA', requirement: 'Un trato justo y la posibilidad de pedir una revisión por una persona', source: 'expectation' },
    { kind: 'external', type: 'regulator', name: 'Autoridad de vigilancia de la IA', requirement: 'Cumplir la regulación de IA y poder demostrarlo', source: 'legal' },
  ]
  if (p.modules.includes('RGPD')) l.push({ kind: 'external', type: 'regulator', name: 'Autoridad de protección de datos', requirement: 'Tratar los datos personales con una base válida y con garantías', source: 'legal' })
  const autoridad = AUTORIDAD_SECTOR[p.sector ?? '']
  if (autoridad) l.push({ kind: 'external', type: 'regulator', name: autoridad, requirement: 'Cumplir los requisitos del sector que afectan a los sistemas de IA', source: 'legal' })
  l.push(
    { kind: 'external', type: 'provider', name: 'Proveedores de sistemas y modelos de IA', requirement: 'Usar sus sistemas según las instrucciones y condiciones acordadas', source: 'contract' },
    { kind: 'internal', type: 'worker', name: 'Personal que usa o supervisa sistemas de IA', requirement: 'Formación, instrucciones claras y capacidad para detener o corregir el sistema', source: 'expectation' },
  )
  if (p.size === null || !PEQUENAS.includes(p.size)) l.push({ kind: 'internal', type: 'worker', name: 'Representación de los trabajadores', requirement: 'Recibir información sobre los sistemas de IA que afectan al trabajo', source: 'expectation' })
  l.push({ kind: 'internal', type: 'management', name: 'Dirección', requirement: 'Conocer los riesgos de la IA y el avance del sistema de gestión para decidir', source: 'internal' })
  return sinRegistrar(l, (x) => x.name, registered)
}
