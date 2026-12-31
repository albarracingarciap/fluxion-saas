import 'server-only'
import { deriveFromApproval, type ApprovalContext } from './derive-approval'

import { deriveAisiaFromFmea, deriveAisiaFromSystem, type AisiaFmeaItem, type AisiaPlanAction } from './derive-aisia'
import { deriveEuRegistry, euRegistrySectionFilter, type EuRegistryContext } from './derive-eu-registry'
import { applicabilityFacts, documentApplicability } from './applicability'
import { SCOPE_DOC_KEY, type FrozenDocumentData } from './org-scope'
import { loadScopeDocumentData } from './org-scope-server'
import { isQualityRef, showsQualityBlock, SYSTEM_DOC_KEY } from './org-system'
import { loadSystemDocumentData } from './org-system-server'
import { deriveFriaDpia, deriveFriaRisks, type FriaRiskItem } from './derive-fria'

import { pickReferenceEvaluation } from '@/lib/fmea/lifecycle-rules'
import { createComplianceClient } from '@/lib/supabase/compliance'
import { createFluxionClient } from '@/lib/supabase/fluxion'
import { formatOutputTypes } from '@/lib/ai-systems/output-types'

/**
 * Composición de un documento regulatorio.
 *
 * La plantilla dice qué epígrafes exige la norma. El documento guarda lo que ha
 * escrito una persona. Y lo derivable —la ficha del sistema, el FMEA, el
 * historial— se recompone aquí en cada lectura, para que el expediente no
 * envejezca en paralelo a la realidad.
 *
 * Regla que no se negocia: **si un dato no está registrado, la sección sale
 * marcada como hueco**. Nunca se rellena con texto plausible. Un expediente
 * regulatorio con párrafos inventados es peor que uno incompleto: el incompleto
 * se corrige, el inventado es una declaración falsa ante una autoridad.
 */

export type SectionSource =
  | 'manual' | 'derived:system' | 'derived:fmea' | 'derived:history'
  // Actas de aprobacion: todo sale de la politica congelada y de los votos.
  | 'derived:approval'
  // Documento de alcance (C-07): sistemas del alcance y registro de Contexto.
  | 'derived:scope' | 'derived:context'
  // Descripción del sistema de gestión (C-09): comités, funciones, políticas y documentos.
  | 'derived:org'

export type TemplateSection = {
  ref: string
  title: string
  guidance: string
  required: boolean
  source: SectionSource
  kind: 'heading' | 'field'
}

export type ComposedSection = TemplateSection & {
  derived: string | null
  manual: string | null
  missing: boolean
}

export type ComposedDocument = {
  document: {
    id: string
    title: string
    status: string
    template_key: string
    template_version: number
    /** Versión del expediente (B09): reabrir uno aprobado crea la siguiente. */
    version: number
    approved_at: string | null
    updated_at: string
  }
  system: { id: string; name: string } | null
  sections: ComposedSection[]
  gaps: Array<{ ref: string; title: string }>
  completeness: number
  staleSince: string | null
  /** Lo que pone la aplicación en el alcance (C-07) y en la descripción del sistema de gestión (C-09): lo de ahora en borrador; después, lo congelado al enviarlo. */
  orgData?: FrozenDocumentData
}

// ── Formato ───────────────────────────────────────────────────────────────────

function line(label: string, value: unknown): string | null {
  if (value === null || value === undefined || value === '') return null
  if (Array.isArray(value)) {
    const items = value.filter(Boolean)
    return items.length ? `${label}: ${items.join(', ')}` : null
  }
  if (typeof value === 'boolean') return `${label}: ${value ? 'sí' : 'no'}`
  return `${label}: ${String(value)}`
}

/** Junta líneas; devuelve null si no había ninguna, que es lo que marca el hueco. */
function block(...parts: Array<string | null>): string | null {
  const clean = parts.filter((p): p is string => Boolean(p))
  return clean.length ? clean.join('\n') : null
}

// ── Derivaciones ──────────────────────────────────────────────────────────────

type SystemRow = Record<string, unknown>

function deriveFromSystem(ref: string, s: SystemRow): string | null {
  switch (ref) {
    case 'IV.1.a':
      return block(
        line('Finalidad prevista', s.intended_use),
        line('Sistema', `${s.name ?? ''}${s.version ? ` v${s.version}` : ''}`.trim() || null),
        line('Proveedor externo', s.external_provider),
        line('Origen del proveedor', s.provider_origin),
        line('Identificador interno', s.internal_id),
      )
    case 'IV.1.b':
      return block(
        line('Herramientas externas', s.has_external_tools),
        line('Integración MLOps', s.mlops_integration),
        line('Entornos activos', s.active_environments),
      )
    case 'IV.1.c':
      return block(
        line('Versión', s.version),
        line('Marcos y librerías', s.frameworks),
        line('Frecuencia de revisión', s.review_frequency),
      )
    case 'IV.2.a':
      return block(
        line('Tipo de sistema', s.ai_system_type),
        line('Modelo base', s.base_model),
        line('Modelo externo', s.external_model),
        line('Ajuste fino', s.has_fine_tuning),
        line('Marcos', s.frameworks),
      )
    case 'IV.2.b':
      return block(
        line('Descripción técnica', s.technical_description),
        line('Tipo de salida', formatOutputTypes(s.output_types, s.output_type) || null),
        line('Totalmente automatizado', s.fully_automated),
        line('Usuarios destinatarios', s.target_users),
        line('Usos prohibidos declarados', s.prohibited_uses),
      )
    case 'IV.2.d':
      return block(
        line('Fuentes de datos', s.data_sources),
        line('Documentación de datos de entrenamiento', s.training_data_doc),
        line('Categorías de datos', s.data_categories),
        line('Categorías especiales', s.special_categories),
        line('Volumen', s.data_volume),
        line('Conservación', s.data_retention),
      )
    case 'IV.2.e':
      return block(
        line('Vigilancia humana implantada', s.has_human_oversight),
        line('Tipo de vigilancia', s.oversight_type),
        line('Mecanismo de reclamación', s.has_complaint_mechanism),
        line('Explicabilidad', s.has_explainability),
      )
    case 'IV.2.g':
      return block(
        line('Evaluación de riesgos realizada', s.has_risk_assessment),
        line('Pruebas adversarias', s.has_adversarial_test),
        line('Registro de eventos', s.has_logging),
        line('Riesgo residual declarado', s.residual_risk),
      )
    // ── FRIA · art. 27 ──────────────────────────────────────────────────────
    case '27.1.a':
      return block(
        line('Finalidad prevista', s.intended_use),
        line('Equipo responsable', s.responsible_team),
        line('Ámbito geográfico', s.geo_scope),
        line('Entornos activos', s.active_environments),
      )
    case '27.1.c':
      return block(
        line('Afecta a personas', s.affects_persons),
        line('Usuarios destinatarios', s.target_users),
        line('Grupos vulnerables', s.vulnerable_groups),
        line('Implica a menores', s.involves_minors),
        line('Escala de uso', s.usage_scale),
      )
    case '27.1.e':
      return block(
        line('Vigilancia humana implantada', s.has_human_oversight),
        line('Tipo de vigilancia', s.oversight_type),
        line('Totalmente automatizado', s.fully_automated),
        line('Explicabilidad', s.has_explainability),
      )
    case '27.1.f':
      return block(
        line('Mecanismo de reclamación', s.has_complaint_mechanism),
        line('Contacto para incidentes', s.incident_contact),
        line('Notas de mitigación', s.mitigation_notes),
        line('Propietario funcional', s.ai_owner),
      )
    case '27.4':
      return block(line('DPIA realizada', s.dpia_completed))

    // ── DPIA · art. 35 RGPD ─────────────────────────────────────────────────
    case '35.2':
      return block(line('Delegado de protección de datos implicado', s.dpo_involved))
    case '35.7.a':
      return block(
        line('Trata datos personales', s.processes_personal_data),
        line('Finalidad prevista', s.intended_use),
        line('Categorías de datos', s.data_categories),
        line('Categorías especiales', s.special_categories),
        line('Bases jurídicas', s.legal_bases),
        line('Bases del art. 9', s.legal_bases_art9),
        line('Fuentes de datos', s.data_sources),
        line('Conservación', s.data_retention),
        line('Transferencias internacionales', s.intl_data_transfers),
      )
    case '35.7.d':
      return block(
        line('Notas de mitigación', s.mitigation_notes),
        line('Registro de eventos', s.has_logging),
        line('Vigilancia humana', s.has_human_oversight),
        line('Mecanismo de reclamación', s.has_complaint_mechanism),
        line('Riesgo residual', s.residual_risk),
      )

    // ── Ficha de modelo · anexo XII ─────────────────────────────────────────
    case 'XII.1.a':
      return block(
        line('Tareas previstas', s.intended_use),
        line('Tipo de sistema', s.ai_system_type),
        line('Tipo de salida', formatOutputTypes(s.output_types, s.output_type) || null),
      )
    case 'XII.1.b':
      return block(
        line('Usos prohibidos declarados', s.prohibited_uses),
        line('Práctica prohibida', s.prohibited_practice),
      )
    case 'XII.1.c':
      return block(
        line('Puesta en servicio', s.deployed_at),
        line('Estado', s.status),
        line('Entornos activos', s.active_environments),
      )
    case 'XII.1.d':
      return block(
        line('Herramientas externas', s.has_external_tools),
        line('Integración MLOps', s.mlops_integration),
      )
    case 'XII.1.e':
      return block(
        line('Versión', s.version),
        line('Marcos y librerías', s.frameworks),
      )
    case 'XII.1.f':
      return block(
        line('Modelo base', s.base_model),
        line('Modelo externo', s.external_model),
        line('Proveedor externo', s.external_provider),
        line('Modelo abierto', s.oss_model_name),
        line('Ajuste fino', s.has_fine_tuning),
      )
    case 'XII.1.g':
      return block(line('Tipo de salida', formatOutputTypes(s.output_types, s.output_type) || null))
    case 'XII.1.h':
      return block(
        line('Licencia', s.oss_license),
        line('Origen del proveedor', s.provider_origin),
      )
    case 'XII.2.c':
      return block(
        line('Fuentes de datos', s.data_sources),
        line('Documentación de entrenamiento', s.training_data_doc),
        line('Volumen', s.data_volume),
      )

    default:
      return null
  }
}

function deriveFromFmea(
  ref: string,
  evaluation: Record<string, unknown> | null,
  plan: Record<string, unknown> | null,
): string | null {
  if (!evaluation && !plan) return null

  // Los mismos riesgos, leídos desde tres normas distintas. La fuente es una:
  // duplicar el análisis por documento sería garantizar que se contradigan.
  if (ref === 'IV.3' || ref === '27.1.d' || ref === '35.7.c') {
    return block(
      line('Zona de riesgo de la evaluación', evaluation?.cached_zone),
      line('Modos de fallo identificados', plan?.modes_count_total),
      line('Modos en zona I', plan?.modes_count_zone_i),
      line('Modos en zona II', plan?.modes_count_zone_ii),
      line('Notas de riesgo residual', plan?.residual_risk_notes),
    )
  }

  if (ref === 'IV.5') {
    return block(
      line('Estado de la evaluación FMEA', evaluation?.state),
      line('Aprobada el', evaluation?.approved_at),
      line('Próxima revisión', evaluation?.next_review_at),
      line('Plan de tratamiento', plan?.code),
      line('Estado del plan', plan?.status),
      line('Acciones totales', plan?.actions_total),
      line('Acciones completadas', plan?.actions_completed),
      line('Riesgos aceptados', plan?.accepted_risk_count),
    )
  }

  return null
}

/**
 * Supervisión humana EFECTIVA, con cifras.
 *
 * El apartado 2(e) del anexo IV y el 27.1.e del FRIA piden describir las
 * medidas de vigilancia humana. Sin datos, eso se redacta como una afirmación
 * —"las decisiones son revisadas por un profesional"— que no demuestra nada.
 *
 * Con el módulo C2 en marcha, la misma sección se responde con la tasa de
 * discordancia y el tiempo de decisión. Es la diferencia entre decir que hay
 * supervisión y poder enseñarla.
 */
function deriveHitl(h: Record<string, unknown> | null): string | null {
  if (!h || Number(h.decisiones ?? 0) === 0) return null

  const total = Number(h.decisiones)
  const conformes = Number(h.conformes ?? 0)
  const discordancia = total ? Math.round(((total - conformes) / total) * 100) : 0
  const mediana = h.mediana_ms != null ? Number(h.mediana_ms) : null

  return block(
    line('Decisiones revisadas por personas (últimos 180 días)', total),
    line('Tasa de discordancia', `${discordancia} %`),
    line('Revisores distintos', h.revisores),
    line(
      'Tiempo mediano de decisión',
      mediana != null
        ? mediana >= 60000
          ? `${Math.round(mediana / 60000)} min`
          : `${(mediana / 1000).toFixed(1)} s`
        : null,
    ),
    line('Veces que se decidió no utilizar el sistema', h.no_usadas),
  )
}

function deriveFromHistory(ref: string, events: Array<Record<string, unknown>>): string | null {
  if (ref !== 'IV.6' || events.length === 0) return null
  return events
    .map((e) => {
      const fecha = new Date(String(e.created_at)).toLocaleDateString('es-ES')
      return `${fecha} · ${e.event_title}${e.event_summary ? ` — ${e.event_summary}` : ''}`
    })
    .join('\n')
}

// ── Composición ───────────────────────────────────────────────────────────────

export async function composeDocument(documentId: string): Promise<ComposedDocument | null> {
  const fluxion = createFluxionClient()

  const { data: doc } = await fluxion
    .from('documents')
    .select('id, title, status, template_key, template_version, version, approved_at, content, frozen_data, organization_id, ai_system_id, approval_request_id, updated_at')
    .eq('id', documentId)
    .maybeSingle()

  if (!doc) return null

  const { data: template } = await fluxion
    .from('document_templates')
    .select('sections')
    .eq('key', doc.template_key)
    .eq('version', doc.template_version)
    .maybeSingle()

  if (!template) return null

  let sectionsDef = (template.sections ?? []) as TemplateSection[]
  const content = (doc.content ?? {}) as Record<string, { text?: string }>

  // El contexto derivable se pide entero de una vez: son cuatro consultas fijas,
  // no una por sección.
  let system: SystemRow | null = null
  let evaluation: Record<string, unknown> | null = null
  let plan: Record<string, unknown> | null = null
  let history: Array<Record<string, unknown>> = []
  let hitl: Record<string, unknown> | null = null
  let euRegistry: EuRegistryContext | null = null
  let fria: { items: FriaRiskItem[]; providerInstructions: string[]; dpia: Record<string, unknown> | null } | null = null
  let aisiaItems: AisiaFmeaItem[] = []
  let aisiaActions: AisiaPlanAction[] = []

  if (doc.ai_system_id) {
    const { data: sys } = await fluxion
      .from('ai_systems')
      .select('*')
      .eq('id', doc.ai_system_id)
      .maybeSingle()
    system = sys ?? null

    // Evaluación de referencia (B07): la vigente; si no hay ninguna aprobada,
    // la última versión. Una reevaluación en curso no entra en el documento.
    const { data: evalRows } = await fluxion
      .from('fmea_evaluations')
      .select('id, state, version, cached_zone, approved_at, next_review_at, deferred_items_count')
      .eq('system_id', doc.ai_system_id)
    const evalRow = pickReferenceEvaluation((evalRows ?? []) as Array<{ id: string; state: string; version: number }>)
    evaluation = evalRow ?? null

    // El plan de esa misma evaluación.
    const { data: planRow } = evalRow
      ? await fluxion
          .from('treatment_plans')
          .select(
            'id, code, status, deadline, modes_count_total, modes_count_zone_i, modes_count_zone_ii, actions_total, actions_completed, accepted_risk_count, residual_risk_notes',
          )
          .eq('system_id', doc.ai_system_id)
          .eq('evaluation_id', evalRow.id)
          .maybeSingle()
      : { data: null }
    plan = planRow ?? null

    // 180 días: el art. 26.6 obliga a conservar los registros al menos seis
    // meses, así que es la ventana que un auditor puede exigir siempre.
    const { data: hitlRows } = await fluxion
      .from('hitl_decisions')
      .select('agreement, decision, reviewer_ref, decided_in_ms')
      .eq('ai_system_id', doc.ai_system_id)
      .gte('occurred_at', new Date(Date.now() - 180 * 86400000).toISOString())

    if (hitlRows && hitlRows.length) {
      const tiempos = hitlRows
        .map((r) => r.decided_in_ms as number | null)
        .filter((x): x is number => x != null)
        .sort((a, b) => a - b)

      hitl = {
        decisiones: hitlRows.length,
        conformes: hitlRows.filter((r) => r.agreement).length,
        no_usadas: hitlRows.filter((r) => r.decision === 'not_used').length,
        revisores: new Set(hitlRows.map((r) => r.reviewer_ref).filter(Boolean)).size,
        mediana_ms: tiempos.length ? tiempos[Math.floor(tiempos.length / 2)] : null,
      }
    }

    const { data: events } = await fluxion
      .from('ai_system_history')
      .select('event_title, event_summary, created_at')
      .eq('ai_system_id', doc.ai_system_id)
      .order('created_at', { ascending: false })
      .limit(15)
    history = events ?? []

    // Registro UE (B16b): datos de la organización y la entrada del proveedor.
    if (doc.template_key === 'eu_registry' && system) {
      const [{ data: org }, { data: registros }] = await Promise.all([
        fluxion.from('organizations')
          .select('name, legal_name, tax_id, registered_address, country, website')
          .eq('id', system.organization_id as string)
          .maybeSingle(),
        fluxion.from('system_evidences')
          .select('external_url')
          .eq('ai_system_id', doc.ai_system_id)
          .contains('tags', ['doc-proveedor-tipo-registro'])
          .not('external_url', 'is', null),
      ])
      euRegistry = {
        system,
        organization: (org as Record<string, unknown> | null) ?? null,
        providerRegistryUrls: ((registros ?? []) as Array<{ external_url: string }>).map((r) => r.external_url),
      }
      // Solo la sección del Anexo VIII que corresponde al sistema (DP-11); si el
      // registro ya no aplica, la de proveedor.
      const seccion = documentApplicability('eu_registry', applicabilityFacts(system)).euRegistrySection ?? 'A'
      const enSeccion = euRegistrySectionFilter(seccion)
      sectionsDef = sectionsDef.filter((d) => enSeccion(d.ref))
    }

    // FRIA (B17b): riesgos de derechos fundamentales del análisis, instrucciones
    // del proveedor y la DPIA del expediente.
    if (doc.template_key === 'fria') {
      const [{ data: itemRows }, { data: instrucciones }, { data: dpiaDoc }] = await Promise.all([
        evalRow
          ? fluxion.from('fmea_items').select('failure_mode_id, status, s_actual').eq('evaluation_id', evalRow.id)
          : Promise.resolve({ data: [] as Array<Record<string, unknown>> }),
        fluxion.from('system_evidences').select('title')
          .eq('ai_system_id', doc.ai_system_id)
          .contains('tags', ['doc-proveedor-tipo-instrucciones']),
        fluxion.from('documents').select('status, version, approved_at')
          .eq('ai_system_id', doc.ai_system_id).eq('template_key', 'dpia').neq('status', 'superseded')
          .maybeSingle(),
      ])
      const modeIds = (itemRows ?? []).map((i) => i.failure_mode_id as string)
      const { data: modes } = modeIds.length
        ? await createComplianceClient().from('failure_modes').select('id, code, name, dimension_id').in('id', modeIds)
        : { data: [] }
      const modeById = new Map(((modes ?? []) as Array<{ id: string; code: string; name: string; dimension_id: string | null }>).map((m) => [m.id, m]))
      fria = {
        items: (itemRows ?? []).map((i) => {
          const m = modeById.get(i.failure_mode_id as string)
          return {
            code: m?.code ?? '—', name: m?.name ?? 'Modo de fallo', dimension_id: m?.dimension_id ?? null,
            status: String(i.status), s_actual: (i.s_actual as number | null) ?? null,
          }
        }),
        providerInstructions: ((instrucciones ?? []) as Array<{ title: string }>).map((e) => e.title),
        dpia: (dpiaDoc as Record<string, unknown> | null) ?? null,
      }
    }

    // AISIA (B15): S3 y S4 citan los modos y las acciones, no solo los recuentos.
    if (doc.template_key === 'aisia' && evalRow) {
      const { data: itemRows } = await fluxion
        .from('fmea_items')
        .select('failure_mode_id, status, s_default_frozen, s_actual')
        .eq('evaluation_id', evalRow.id)
      const modeIds = (itemRows ?? []).map((i) => i.failure_mode_id as string)
      const { data: modes } = modeIds.length
        ? await createComplianceClient().from('failure_modes').select('id, code, name').in('id', modeIds)
        : { data: [] }
      const modeById = new Map(((modes ?? []) as Array<{ id: string; code: string; name: string }>).map((m) => [m.id, m]))
      aisiaItems = (itemRows ?? []).map((i) => ({
        code: modeById.get(i.failure_mode_id as string)?.code ?? '—',
        name: modeById.get(i.failure_mode_id as string)?.name ?? 'Modo de fallo',
        status: String(i.status),
        s_default_frozen: Number(i.s_default_frozen),
        s_actual: (i.s_actual as number | null) ?? null,
      }))
      if (plan?.id) {
        const { data: actionRows } = await fluxion
          .from('treatment_actions')
          .select('option, status')
          .eq('plan_id', plan.id as string)
        aisiaActions = (actionRows ?? []) as AisiaPlanAction[]
      }
    }
  }

  // Contexto del acta. Solo se pide si el documento sale de una solicitud, que
  // es el unico caso en que hay secciones 'derived:approval'.
  let aprobacion: ApprovalContext | null = null
  if (doc.approval_request_id) {
    aprobacion = await cargarContextoAprobacion(doc.approval_request_id)
  }

  // Sin los datos no se compone: un fallo de lectura parecería un apartado vacío.
  let orgData: FrozenDocumentData | null = null
  const loadOrgData = doc.template_key === SCOPE_DOC_KEY ? loadScopeDocumentData
    : doc.template_key === SYSTEM_DOC_KEY ? loadSystemDocumentData : null
  if (loadOrgData) {
    orgData = (doc.status !== 'draft' && (doc.frozen_data as FrozenDocumentData | null))
      || await loadOrgData(fluxion, doc.organization_id)
    if (!orgData) return null
  }

  // El bloque del AI Act, Art. 17, solo sale si hay algún sistema que lo pida (C-09).
  const sinCalidad = doc.template_key === SYSTEM_DOC_KEY && orgData !== null && !showsQualityBlock(orgData, content)

  const sections: ComposedSection[] = sectionsDef.filter((def) => !(sinCalidad && isQualityRef(def.ref))).map((def) => {
    let derived: string | null = null
    const esAisia = def.ref.startsWith('AISIA.')
    if (fria && def.ref === '27.1.d') {
      derived = deriveFriaRisks({ evaluation, items: fria.items, providerInstructions: fria.providerInstructions })
    } else if (fria && def.ref === '27.4') {
      derived = deriveFriaDpia({ dpia: fria.dpia, system })
    } else if (def.source === 'derived:system' && euRegistry) {
      derived = deriveEuRegistry(def.ref, euRegistry)
    } else if (def.source === 'derived:system' && system) {
      derived = esAisia ? deriveAisiaFromSystem(def.ref, system) : deriveFromSystem(def.ref, system)
    } else if (def.source === 'derived:fmea') {
      derived = esAisia
        ? deriveAisiaFromFmea(def.ref, evaluation, plan, aisiaItems, aisiaActions)
        : deriveFromFmea(def.ref, evaluation, plan)
    }
    else if (def.source === 'derived:history') derived = deriveFromHistory(def.ref, history)
    else if (def.source === 'derived:approval') derived = deriveFromApproval(def.ref, aprobacion)
    else if (def.source === 'derived:scope' || def.source === 'derived:context' || def.source === 'derived:org') derived = orgData?.sections[def.ref] ?? null

    // Anexo IV 2(e) y FRIA 27.1.e piden las medidas de vigilancia humana. Si
    // hay decisiones registradas, se añaden a lo que ya diga la ficha: una
    // afirmación respaldada por cifras, en vez de solo la afirmación.
    if (def.ref === 'IV.2.e' || def.ref === '27.1.e') {
      const evidencia = deriveHitl(hitl)
      if (evidencia) {
        derived = derived
          ? `${derived}

Supervisión humana efectiva registrada:
${evidencia}`
          : `Supervisión humana efectiva registrada:
${evidencia}`
      }
    }

    const manual = content[def.ref]?.text?.trim() || null

    return {
      ...def,
      derived,
      manual,
      missing: def.kind === 'field' && !derived && !manual,
    }
  })

  const obligatorias = sections.filter((s) => s.kind === 'field' && s.required)
  const cubiertas = obligatorias.filter((s) => !s.missing)
  const gaps = obligatorias.filter((s) => s.missing).map((s) => ({ ref: s.ref, title: s.title }))

  // "Obsoleto" se calcula al leer, comparando la ficha del sistema con la última
  // edición del documento. Un disparador sobre media docena de tablas de origen
  // sería mantenimiento perpetuo a cambio de un aviso que la pantalla da sola.
  const sysUpdated = system?.updated_at ? String(system.updated_at) : null
  const staleSince = sysUpdated && sysUpdated > doc.updated_at ? sysUpdated : null

  return {
    document: {
      id: doc.id,
      title: doc.title,
      status: doc.status,
      template_key: doc.template_key,
      template_version: doc.template_version,
      version: Number(doc.version ?? 1),
      approved_at: (doc.approved_at as string | null) ?? null,
      updated_at: doc.updated_at,
    },
    system: system ? { id: String(system.id), name: String(system.name) } : null,
    sections,
    gaps,
    completeness: obligatorias.length ? cubiertas.length / obligatorias.length : 1,
    staleSince,
    ...(orgData ? { orgData } : {}),
  }
}


/**
 * Contexto de un acta: la solicitud, sus votos y —si el objeto es un plan— sus
 * datos de riesgo.
 *
 * Con el cliente del usuario: un acta la lee quien puede leer la solicitud, y
 * la RLS ya lo resuelve. No hace falta rol de servicio para componer.
 */
async function cargarContextoAprobacion(requestId: string): Promise<ApprovalContext | null> {
  const fluxion = createFluxionClient()

  const { data: request } = await fluxion
    .from('v_approval_requests')
    .select('id, object_type, object_id, object_label, status, requested_at, closed_at, closed_reason, requested_by_name')
    .eq('id', requestId)
    .maybeSingle()

  if (!request) return null

  const { data: snapshot } = await fluxion
    .from('approval_requests')
    .select('policy_snapshot')
    .eq('id', requestId)
    .maybeSingle()

  const { data: decisiones } = await fluxion
    .from('approval_decisions')
    .select('position, decision, reason, decided_at, actor_profile_id, on_behalf_of')
    .eq('request_id', requestId)
    .order('position')
    .order('decided_at')

  const ids = (decisiones ?? [])
    .flatMap((d) => [d.actor_profile_id, d.on_behalf_of].filter(Boolean) as string[])
    .filter((id, i, todos) => todos.indexOf(id) === i)

  const { data: perfiles } = ids.length
    ? await fluxion.from('profiles').select('id, full_name, email').in('id', ids)
    : { data: [] as Array<{ id: string; full_name: string | null; email: string | null }> }

  const nombre = (id: string | null) => {
    if (!id) return null
    const p = (perfiles ?? []).find((x) => x.id === id)
    return p?.full_name || p?.email || null
  }

  let plan: ApprovalContext['plan'] = null
  if (request.object_type === 'treatment_plan') {
    const { data: fila } = await fluxion
      .from('treatment_plans')
      .select('code, approval_level, accepted_risk_count')
      .eq('id', request.object_id)
      .maybeSingle()
    plan = fila ?? null
  }

  return {
    request: {
      ...request,
      policy_snapshot: (snapshot?.policy_snapshot ?? {}) as Record<string, unknown>,
    },
    decisions: (decisiones ?? []).map((d) => ({
      position:       d.position,
      decision:       d.decision,
      reason:         d.reason,
      decided_at:     d.decided_at,
      actor_name:     nombre(d.actor_profile_id),
      on_behalf_name: nombre(d.on_behalf_of),
    })),
    plan,
  }
}
