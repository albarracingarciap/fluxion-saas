/**
 * Claves del catálogo de plantillas.
 *
 * Vive fuera de `actions.ts` porque aquel fichero lleva `'use server'`, y un
 * módulo de acciones de servidor solo puede exportar funciones asíncronas: una
 * constante o un validador síncrono rompen el build.
 */

export const TEMPLATE_KEYS = ['annex_iv', 'eu_registry', 'post_market_plan', 'fria', 'dpia', 'model_card', 'aisia'] as const

export type TemplateKey = (typeof TEMPLATE_KEYS)[number]

export function isTemplateKey(v: string): v is TemplateKey {
  return (TEMPLATE_KEYS as readonly string[]).includes(v)
}

/**
 * Rótulo y referencia legal de cada plantilla (B09, E15). Antes todos los PDF
 * decían «Anexo IV», también la FRIA, la DPIA y la ficha del modelo.
 */
export const TEMPLATE_META: Record<TemplateKey, { label: string; legalRef: string; slug: string }> = {
  annex_iv:   { label: 'Anexo IV',          legalRef: 'Reglamento (UE) 2024/1689 · Anexo IV · Artículo 11, apartado 1', slug: 'anexo-iv' },
  fria:       { label: 'FRIA',              legalRef: 'Reglamento (UE) 2024/1689 · Artículo 27',                       slug: 'fria' },
  dpia:       { label: 'DPIA',              legalRef: 'Reglamento (UE) 2016/679 · Artículo 35',                        slug: 'dpia' },
  model_card: { label: 'Ficha del modelo',  legalRef: 'Reglamento (UE) 2024/1689 · Artículo 53.1.b · Anexo XII',       slug: 'ficha-modelo' },
  // B16b: el registro en la base de datos de la UE (DP-06), con la sección del Anexo VIII que toque (DP-11).
  eu_registry: { label: 'Ficha para el registro UE', legalRef: 'Reglamento (UE) 2024/1689 · Artículo 49 · Anexo VIII',          slug: 'registro-ue' },
  // B26: plan de vigilancia poscomercialización del proveedor de alto riesgo (Art. 72, DP-11).
  post_market_plan: { label: 'Plan de vigilancia poscomercialización', legalRef: 'Reglamento (UE) 2024/1689 · Artículo 72 · Anexo IV, punto 9', slug: 'plan-vigilancia-poscomercializacion' },
  // B15: la AISIA es una plantilla más del expediente (DP-05).
  aisia:      { label: 'AISIA',             legalRef: 'ISO/IEC 42001 · §6.1.4 · Anexo A.5',                             slug: 'aisia' },
}

/**
 * Plantillas cuyo documento aprobado se notifica a una autoridad o se presenta
 * en un registro (B17b). Fluxion no envía nada: deja constancia de cuándo, a
 * quién y con qué referencia.
 */
export const DOCUMENT_NOTIFICATION: Partial<Record<TemplateKey, {
  title: string
  legalRef: string
  authorityLabel: string
  authorityDefault: string
  pendingWarning: string
}>> = {
  fria: {
    title: 'Notificación a la autoridad de vigilancia del mercado',
    legalRef: 'AI Act, Art. 27.3',
    authorityLabel: 'Autoridad notificada',
    authorityDefault: 'Autoridad de vigilancia del mercado',
    pendingWarning: 'La FRIA está aprobada pero no consta su notificación a la autoridad de vigilancia del mercado (Art. 27.3).',
  },
  eu_registry: {
    title: 'Presentación en la base de datos de la UE',
    legalRef: 'AI Act, Art. 49',
    authorityLabel: 'Registro',
    authorityDefault: 'Base de datos de la UE (Art. 71)',
    pendingWarning: 'La ficha está aprobada pero no consta su presentación en la base de datos de la UE (Art. 49).',
  },
}

/**
 * Documentos de la organización (C-04): no pertenecen a ningún sistema y no
 * salen en los expedientes.
 */
export const ORG_TEMPLATE_KEYS = ['ai_policy', 'aims_scope', 'aims_description', 'responsible_development', 'responsible_use', 'procedure'] as const

export type OrgTemplateKey = (typeof ORG_TEMPLATE_KEYS)[number]

export function isOrgTemplateKey(v: string): v is OrgTemplateKey {
  return (ORG_TEMPLATE_KEYS as readonly string[]).includes(v)
}

export const ORG_TEMPLATE_META: Record<OrgTemplateKey, { label: string; legalRef: string; slug: string; clause: string }> = {
  ai_policy: { label: 'Política de IA', legalRef: 'ISO/IEC 42001 · §5.2 · Anexo A.2', slug: 'politica-ia', clause: 'ISO42001-5.2' },
  aims_scope: { label: 'Alcance del sistema de gestión', legalRef: 'ISO/IEC 42001 · §4.3', slug: 'alcance-sistema-gestion', clause: 'ISO42001-4.3' },
  aims_description: { label: 'Descripción del sistema de gestión', legalRef: 'ISO/IEC 42001 · §4.4', slug: 'descripcion-sistema-gestion', clause: 'ISO42001-4.4' },
  // C-25: de `procedure` hay tantos como haga falta, cada uno con su nombre.
  responsible_development: { label: 'Desarrollo responsable de la IA', legalRef: 'ISO/IEC 42001 · Anexo A.6.1.3', slug: 'desarrollo-responsable', clause: 'ISO42001-7.5' },
  responsible_use: { label: 'Uso responsable de la IA', legalRef: 'ISO/IEC 42001 · Anexo A.9.2', slug: 'uso-responsable', clause: 'ISO42001-7.5' },
  procedure: { label: 'Procedimiento', legalRef: 'ISO/IEC 42001 · §7.5', slug: 'procedimiento', clause: 'ISO42001-7.5' },
}

export function templateMeta(key: string) {
  if (isTemplateKey(key)) return TEMPLATE_META[key]
  if (isOrgTemplateKey(key)) return ORG_TEMPLATE_META[key]
  // Las actas se generan con la misma maquinaria, pero no son expedientes.
  if (key === 'approval_minutes') return { label: 'Acta de aprobación', legalRef: '', slug: 'acta-aprobacion' }
  return { label: 'Expediente', legalRef: '', slug: 'expediente' }
}

export const DOCUMENT_STATUS_LABELS: Record<string, string> = {
  draft: 'Borrador',
  in_review: 'En revisión',
  approved: 'Aprobado',
  superseded: 'Sustituido',
}

export type TemplateOption = {
  key: string
  title: string
  description: string | null
  framework: string
  hasDocument: boolean
  /** Aplicabilidad al sistema (DP-11): redactar, documentación del proveedor o no aplica. */
  mode: 'redactar' | 'proveedor' | 'no_aplica'
  reason: string
  /** No aplica, pero se puede adjuntar la documentación del proveedor (Anexo IV y registro UE). */
  optionalProviderDocs?: boolean
  /** No aplica, pero se puede redactar como buena práctica (DP-12, FRIA). */
  voluntary?: boolean
  /** No aplica porque falta un dato de la ficha (DP-12). */
  missingAnswer?: 'publicBody'
}
