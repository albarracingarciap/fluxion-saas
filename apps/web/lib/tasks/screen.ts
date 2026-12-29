import 'server-only'

import { redirect } from 'next/navigation'

import type { Member, System } from '@/components/tasks/CreateTaskModal'
import { getAppAuthState } from '@/lib/auth/app-state'
import { createFluxionClient } from '@/lib/supabase/fluxion'
import { fetchTasks } from './data'
import { withOrigins } from './origin-server'

/** Lo común a las tres vistas de Mi trabajo › Tareas: lista, tablero y calendario. */
export async function loadTaskScreen() {
  const { user, membership } = await getAppAuthState()
  if (!user || !membership) redirect('/login')

  const fluxion = createFluxionClient()
  const organizationId = membership.organization_id
  const [tasks, membersRes, systemsRes, profileRes] = await Promise.all([
    fetchTasks(fluxion, organizationId).then((t) => withOrigins(organizationId, t)),
    fluxion.from('profiles').select('id, full_name').eq('organization_id', organizationId).neq('is_active', false).order('full_name'),
    fluxion.from('ai_systems').select('id, name').eq('organization_id', organizationId).order('name'),
    fluxion.from('profiles').select('id').eq('user_id', user.id).single(),
  ])

  return {
    fluxion,
    organizationId,
    tasks,
    members: (membersRes.data ?? []) as Member[],
    systems: (systemsRes.data ?? []) as System[],
    currentProfileId: (profileRes.data?.id ?? null) as string | null,
  }
}
