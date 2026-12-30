import 'server-only'

import { createComplianceClient } from '@/lib/supabase/compliance'
import { createNoCacheAdminClient } from '@/lib/supabase/ingest'
import { normalizeAnnexCodes, type AnnexContext } from './annex-comparison'

/**
 * Lo que necesita la comparación del plan con el anexo A (C-16): la
 * correspondencia de las plantillas y los controles aplicables en la
 * Declaración. Null si no se pudo leer: sin los datos, todo parecería sin cubrir.
 */
export async function loadAnnexContext(organizationId: string, aiSystemId: string): Promise<{
  context: AnnexContext
  /** Controles del anexo A de cada plantilla. */
  codesByTemplate: Record<string, string[]>
} | null> {
  // Service role, como la Declaración (lib/templates/data.ts), sin caché: filtra por organización.
  const [{ data: mapa, error: mapaError }, { data: controles, error: soaError }] = await Promise.all([
    createComplianceClient().from('control_template_soa_controls').select('template_id, soa_control_code'),
    createNoCacheAdminClient().from('organization_soa_controls')
      .select('control_code, organization_soa_system_links ( ai_system_id )')
      .eq('organization_id', organizationId).eq('is_applicable', true),
  ])
  if (mapaError || soaError) {
    console.error('[loadAnnexContext]', mapaError?.message ?? soaError?.message)
    return null
  }

  const filas = (mapa ?? []) as Array<{ template_id: string; soa_control_code: string }>
  const codesByTemplate: Record<string, string[]> = {}
  for (const r of filas) (codesByTemplate[r.template_id] ??= []).push(r.soa_control_code)
  for (const id of Object.keys(codesByTemplate)) codesByTemplate[id] = normalizeAnnexCodes(codesByTemplate[id])

  return {
    context: {
      applicable: ((controles ?? []) as Array<{ control_code: string; organization_soa_system_links: Array<{ ai_system_id: string }> | null }>)
        .map((c) => ({ code: c.control_code, linked: (c.organization_soa_system_links ?? []).some((l) => l.ai_system_id === aiSystemId) })),
      catalogCodes: normalizeAnnexCodes(filas.map((r) => r.soa_control_code)),
    },
    codesByTemplate,
  }
}
