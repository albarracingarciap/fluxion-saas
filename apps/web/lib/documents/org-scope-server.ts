import 'server-only'

import { loadContextRegistry } from '@/lib/iso/context-server'
import { scopeDocumentData, systemsInScope, type FrozenDocumentData, type ScopeSystem } from './org-scope'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type FluxionClient = any

/** Sistemas que hay ahora en el alcance y sus etiquetas. Null si no se pudo leer. */
export async function loadScopeSystems(client: FluxionClient, organizationId: string): Promise<{ systems: ScopeSystem[]; tags: string[]; text: string } | null> {
  const [meta, sistemas] = await Promise.all([
    client.from('organization_soa_metadata').select('scope, scope_system_tags').eq('organization_id', organizationId).maybeSingle(),
    client.from('ai_systems').select('id, name, tags, status').eq('organization_id', organizationId),
  ])
  const fallo = meta.error ?? sistemas.error
  if (fallo) { console.error('[alcance] no se pudo leer:', fallo.message); return null }
  const tags = (meta.data?.scope_system_tags as string[] | null) ?? []
  return {
    tags,
    text: String(meta.data?.scope ?? '').trim(),
    systems: systemsInScope((sistemas.data ?? []) as Array<ScopeSystem & { tags: string[] | null; status: string | null }>, tags),
  }
}

/** Lo que la aplicación pone en el documento de alcance, con los datos de ahora. Null si algo no se pudo leer. */
export async function loadScopeDocumentData(client: FluxionClient, organizationId: string): Promise<FrozenDocumentData | null> {
  const [alcance, context] = await Promise.all([loadScopeSystems(client, organizationId), loadContextRegistry(client, organizationId)])
  return alcance && context && scopeDocumentData({ ...alcance, context, now: new Date().toISOString() })
}
