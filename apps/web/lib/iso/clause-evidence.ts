import 'server-only'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type FluxionClient = any

/**
 * Vincula una evidencia a una cláusula del sistema de gestión, creando su fila si
 * aún no existe. No cambia su estado. La usan el acta de la revisión por la
 * dirección (C-08) y los documentos de la organización (C-05).
 */
export async function linkEvidenceToClause(admin: FluxionClient, organizationId: string, evidenceId: string, code: string): Promise<void> {
  const { data: fila } = await admin
    .from('organization_obligations')
    .upsert({ organization_id: organizationId, obligation_code: code }, { onConflict: 'organization_id,obligation_code', ignoreDuplicates: true })
    .select('id')
    .maybeSingle()
  let id = fila?.id as string | undefined
  if (!id) {
    const { data } = await admin.from('organization_obligations').select('id')
      .eq('organization_id', organizationId).eq('obligation_code', code).maybeSingle()
    id = data?.id
  }
  if (!id) return
  const { error } = await admin.from('organization_obligation_evidences')
    .upsert({ obligation_id: id, evidence_id: evidenceId, organization_id: organizationId }, { onConflict: 'obligation_id,evidence_id', ignoreDuplicates: true })
  if (error) console.error('[clause-evidence] no se pudo vincular la evidencia:', error)
}
