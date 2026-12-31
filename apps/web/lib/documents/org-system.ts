/**
 * Descripción del sistema de gestión (C-09; ISO/IEC 42001, §4.4): los apartados
 * que pone la aplicación, el texto inicial de los procesos, qué ha cambiado
 * desde que se envió y el bloque del AI Act, Art. 17.
 *
 * Los datos se congelan al enviar el documento a aprobación, como en el de
 * alcance (`org-scope.ts`).
 *
 * Módulo puro.
 */

import {
  APPROVAL_COMMITTEE_TYPES, APPROVAL_GAP_LAYERS, APPROVAL_STEP_CONDITIONS, approvalObjectTypeLabel,
} from '../approvals/catalog'
import { getRoleLabel } from '../auth/role-labels'
import { effectiveQuorum, getGovernanceFunctionLabel, GOVERNANCE_FUNCTIONS, votingMembers } from '../governance/functions'
import type { FrozenDocumentData, FrozenItem } from './org-scope'
import { templateMeta } from './templates'

export const SYSTEM_DOC_KEY = 'aims_description'
export const SYSTEM_DOC_HREF = `/plantillas/sgai-iso42001/documentos/${SYSTEM_DOC_KEY}`

/** Apartados cuyos cambios se avisan después de enviar el documento. */
const APARTADOS = { 'DES.2.1': 'Comités', 'DES.2.2': 'Responsable y funciones', 'DES.2.3': 'Aprobaciones' } as const

/** Bloque opcional del proveedor de alto riesgo: los aspectos del AI Act, Art. 17.1. */
const QUALITY_BLOCK = 'DES.4'
export const QUALITY_REFS: readonly string[] = 'abcdefghijklm'.split('').map((l) => `${QUALITY_BLOCK}.${l}`)
export const isQualityRef = (ref: string) => ref === QUALITY_BLOCK || ref.startsWith(`${QUALITY_BLOCK}.`)

type Content = Record<string, { text?: string } | undefined>
const escrito = (c: Content, ref: string) => (c[ref]?.text ?? '').trim() !== ''

/** El bloque se muestra si hay algún sistema que lo pida o si ya tiene texto: lo escrito no se esconde. */
export const showsQualityBlock = (data: FrozenDocumentData, content: Content) =>
  data.quality_system === true || QUALITY_REFS.some((r) => escrito(content, r))

export const qualityComplete = (content: Content) => QUALITY_REFS.every((r) => escrito(content, r))

/**
 * Texto con el que empieza el documento: los procesos que cubre la aplicación.
 * Es un punto de partida que la organización revisa y adapta.
 */
export const SYSTEM_DOC_STARTER: Record<string, string> = {
  'DES.1.1': [
    ['Inventario de sistemas de IA', 'sistemas que la organización desarrolla, suministra o usa', 'ficha de cada sistema, con su finalidad, sus datos y su responsable', 'Responsable del sistema'],
    ['Clasificación según el AI Act', 'ficha del sistema', 'nivel de riesgo, papel de la organización y obligaciones aplicables', 'Responsable del sistema, con el Analista de cumplimiento'],
    ['Evaluación de riesgos', 'ficha del sistema y catálogo de modos de fallo', 'riesgos valorados y aprobados', 'Analista de riesgos'],
    ['Evaluación de impacto (AISIA)', 'ficha del sistema y evaluación de riesgos', 'efectos sobre las personas, los grupos y la sociedad', 'Analista de riesgos'],
    ['Tratamiento de riesgos', 'evaluación de riesgos aprobada', 'plan de tratamiento, tareas y riesgo residual aceptado', 'Analista de riesgos y Responsable del sistema'],
    ['Gestión de evidencias', 'documentos y registros de los demás procesos', 'evidencias revisadas, con su vigencia', 'Responsable del SGAI'],
    ['Gestión de incidentes', 'incidentes detectados o comunicados', 'análisis, medidas y, si procede, notificación a la autoridad', 'Responsable del sistema'],
    ['Revisión por la dirección', 'resultados de los demás procesos, auditorías y cambios del contexto', 'decisiones de mejora y recursos', 'Dirección'],
  ].map(([nombre, entradas, salidas, responsable]) => `${nombre}\nEntradas: ${entradas}.\nSalidas: ${salidas}.\nResponsable: ${responsable}.`).join('\n\n'),
  'DES.1.2': [
    'El inventario es el punto de partida: sin ficha no hay clasificación ni evaluación.',
    'La clasificación decide qué obligaciones y qué documentos corresponden a cada sistema.',
    'La evaluación de riesgos y la de impacto alimentan el plan de tratamiento, que a su vez da el estado de los controles de la Declaración de Aplicabilidad.',
    'Las evidencias acreditan lo hecho en cada proceso.',
    'Los incidentes y los cambios de un sistema obligan a revisar su clasificación, sus riesgos y su impacto.',
    'La revisión por la dirección recibe los resultados de todos y decide las mejoras, que vuelven al proceso que corresponda.',
  ].map((l) => `- ${l}`).join('\n'),
}

// ── Lo que pone la aplicación ───────────────────────────────────────────────

export type SystemDocCommittee = {
  id: string; name: string; type: string; cadenceMonths: number | null; quorum: number | null
  /** Miembros activos. */
  members: ReadonlyArray<{ name: string; committee_role: string }>
}

export type SystemDocStep = {
  position: number; approver_type: string; approver_ref: string; quorum: number | null
  fallback_role: string | null; kind: string | null; condition: Record<string, string[]> | null
}

export type SystemDocPolicy = { id: string; name: string; object_type: string; conditions: Record<string, string[]> | null; steps: readonly SystemDocStep[] }

export type SystemDocInput = {
  committees: readonly SystemDocCommittee[]
  sgaiManagers: readonly string[]
  /** Persona activa designada para cada función. */
  functions: ReadonlyMap<string, string>
  policies: readonly SystemDocPolicy[]
  /** Nombre de los miembros, por su id de perfil. */
  people: ReadonlyMap<string, string>
  /** `name`: el de un procedimiento propio (C-25); los demás llevan el de su plantilla. */
  documents: ReadonlyArray<{ template_key: string; name?: string; version: number; approved_at: string }>
  /** Hay algún sistema de alto riesgo, no retirado, del que la organización es proveedora. */
  highRiskProvider: boolean
  now: string
}

const orden = (a: string, b: string) => a.localeCompare(b, 'es')
const CARGO: Record<string, string> = { president: ' (presidencia)', secretary: ' (secretaría)' }

function comite(c: SystemDocCommittee): FrozenItem {
  const conVoto = votingMembers(c.members)
  const asesores = c.members.filter((m) => m.committee_role === 'advisor').map((m) => m.name).sort(orden)
  const nombres = conVoto.map((m) => `${m.name}${CARGO[m.committee_role] ?? ''}`).sort(orden)
  const detalle = [
    nombres.length > 0 ? `miembros con voto, ${nombres.join(', ')}` : 'sin miembros con voto',
    asesores.length > 0 && `con voz y sin voto, ${asesores.join(', ')}`,
    nombres.length > 0 && `quórum de ${effectiveQuorum(c.quorum, conVoto.length)}`,
    c.cadenceMonths && (c.cadenceMonths === 1 ? 'reunión cada mes' : `reunión cada ${c.cadenceMonths} meses`),
  ].filter(Boolean).join('; ')
  return { id: c.id, label: c.name, detail: detalle }
}

function paso(p: SystemDocStep, input: SystemDocInput): string {
  const quien = p.approver_type === 'role' ? getRoleLabel(p.approver_ref)
    : p.approver_type === 'profile' ? input.people.get(p.approver_ref) ?? 'persona designada'
      : p.approver_type === 'function' ? getGovernanceFunctionLabel(p.approver_ref)
        : p.approver_type === 'committee_type' ? APPROVAL_COMMITTEE_TYPES.find((c) => c.key === p.approver_ref)?.label ?? p.approver_ref
          : input.committees.find((c) => c.id === p.approver_ref)?.name ?? 'comité'
  // Sin respaldo elegido decide el Responsable del SGAI; una consulta sin nadie se omite.
  const respaldo = p.kind !== 'consultation' && (p.approver_type === 'committee_type' || p.approver_type === 'function')
    ? ` (si no lo hay, ${getRoleLabel(p.fallback_role ?? 'sgai_manager')})` : ''
  const cuando = Object.keys(p.condition ?? {})
    .map((k) => APPROVAL_STEP_CONDITIONS.find((c) => c.key === k)?.label.toLowerCase()).filter(Boolean).map((t) => `, ${t}`).join('')
  return `${p.kind === 'consultation' ? 'consulta a' : 'aprueba'} ${quien}${respaldo}${cuando}`
}

function valorCondicion(clave: string, v: string): string {
  if (clave === 'template_key') return templateMeta(v).label
  if (clave === 'approval_level') return v.replace('level_', 'nivel ')
  if (clave === 'gap_layer') return APPROVAL_GAP_LAYERS.find((g) => g.key === v)?.label ?? v
  return v
}

function politica(p: SystemDocPolicy, input: SystemDocInput): FrozenItem {
  const casos = Object.entries(p.conditions ?? {}).flatMap(([k, vs]) => vs.map((v) => valorCondicion(k, v)))
  const pasos = [...p.steps].sort((a, b) => a.position - b.position).map((s) => paso(s, input))
  return {
    id: p.id, label: p.name,
    detail: `${approvalObjectTypeLabel(p.object_type)}${casos.length > 0 ? ` (${casos.join(', ')})` : ''}; ${pasos.join('; ') || 'sin pasos'}`,
  }
}

const texto = (items: readonly FrozenItem[]) => items.length === 0 ? null : items.map((i) => `- ${i.label}: ${i.detail}.`).join('\n')

export function systemDocumentData(input: SystemDocInput): FrozenDocumentData {
  const comites = input.committees.map(comite).sort((a, b) => orden(a.label, b.label))
  const funciones: FrozenItem[] = input.sgaiManagers.length === 0 && input.functions.size === 0 ? [] : [
    { id: 'sgai_manager', label: getRoleLabel('sgai_manager'), detail: [...input.sgaiManagers].sort(orden).join(', ') || 'sin asignar' },
    ...GOVERNANCE_FUNCTIONS.map((f) => ({ id: f.key as string, label: f.label, detail: input.functions.get(f.key) ?? 'sin designar' })),
  ]
  const politicas = input.policies.map((p) => politica(p, input)).sort((a, b) => orden(a.label, b.label) || orden(a.id, b.id))
  const documentos = input.documents
    .filter((d) => d.template_key !== SYSTEM_DOC_KEY)
    .map((d) => ({ id: d.template_key, label: d.name ?? templateMeta(d.template_key).label, detail: `versión ${d.version}, del ${new Date(d.approved_at).toLocaleDateString('es-ES')}` }))
    .sort((a, b) => orden(a.label, b.label))
  return {
    frozen_at: input.now,
    sections: { 'DES.2.1': texto(comites), 'DES.2.2': texto(funciones), 'DES.2.3': texto(politicas), 'DES.3.1': texto(documentos) },
    systems: [],
    items: { 'DES.2.1': comites, 'DES.2.2': funciones, 'DES.2.3': politicas },
    quality_system: input.highRiskProvider,
  }
}

/**
 * Qué ha cambiado en los comités, las funciones y las políticas desde que se
 * envió el documento; null si nada. «Comités: se añade A; cambia B.»
 */
export function systemChangeText(documented: FrozenDocumentData, now: FrozenDocumentData): string | null {
  const frases = Object.entries(APARTADOS).flatMap(([ref, titulo]) => {
    const antes = documented.items?.[ref] ?? []
    const ahora = now.items?.[ref] ?? []
    const nombres = (l: readonly FrozenItem[]) => l.map((i) => i.label).join(', ')
    const nuevos = ahora.filter((i) => !antes.some((x) => x.id === i.id))
    const fuera = antes.filter((i) => !ahora.some((x) => x.id === i.id))
    const distintos = ahora.filter((i) => antes.some((x) => x.id === i.id && (x.label !== i.label || x.detail !== i.detail)))
    const partes = [
      nuevos.length > 0 && `se añade ${nombres(nuevos)}`,
      fuera.length > 0 && `se quita ${nombres(fuera)}`,
      distintos.length > 0 && `cambia ${nombres(distintos)}`,
    ].filter(Boolean)
    return partes.length > 0 ? [`${titulo}: ${partes.join('; ')}.`] : []
  })
  return frases.length > 0 ? frases.join(' ') : null
}

/** Descripción aprobada, con su PDF como evidencia válida. */
export type SystemDocumentFact = {
  version: number
  approvedAt: string
  /** AAAA-MM-DD; null si la plantilla no tiene vigencia. */
  reviewDue: string | null
  /** Qué ha cambiado desde que se envió a aprobación; null si nada. */
  changes: string | null
}
