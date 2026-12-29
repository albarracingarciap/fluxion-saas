import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

import { insertAiSystemHistoryEvents } from '@/lib/ai-systems/history'
import { createFluxionClient } from '@/lib/supabase/fluxion'
import { syncCeaseUseTasks } from '@/lib/ai-act/cease-use-server'
import { RECONCILE_NO_PERMISSION, canReconcile } from '@/lib/ai-act/reconciliation'
import { getAppAuthState } from '@/lib/auth/app-state'
import { excluirBrechas } from '@/lib/gaps/exclusion'

/** Obligación que se decidió excluir: el servicio la deja Pendiente (C-31). */
type RequestedExclusion = { obligation_id: string; code: string; label: string; rationale: string }

const AGENT_URL = process.env.AGENT_SERVER_URL || 'http://localhost:8001'

async function getUserToken(): Promise<string | null> {
  const cookieStore = cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name) { return cookieStore.get(name)?.value },
        set() {},
        remove() {},
      },
    }
  )
  const { data: { session } } = await supabase.auth.getSession()
  return session?.access_token || null
}

export async function POST(
  request: NextRequest,
  { params }: { params: { systemId: string } }
) {
  const token = await getUserToken()
  if (!token) {
    return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
  }

  const { user, profile } = await getAppAuthState()
  if (!user || !profile) {
    return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
  }
  if (!canReconcile(profile)) {
    return NextResponse.json({ error: RECONCILE_NO_PERMISSION, detail: RECONCILE_NO_PERMISSION }, { status: 403 })
  }

  const body = await request.json()

  const agentResponse = await fetch(
    `${AGENT_URL}/api/v1/systems/${params.systemId}/reconcile`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    }
  )

  const data = await agentResponse.json()

  if (!agentResponse.ok) {
    return NextResponse.json(data, { status: agentResponse.status })
  }

  // Rastro en el historial del sistema (B13a, I10): la conciliación fija la
  // clasificación vigente y sus obligaciones.
  try {
    const fluxion = createFluxionClient()
    const { data: sistema } = await fluxion
      .from('ai_systems')
      .select('organization_id, aiact_risk_level, aiact_risk_basis')
      .eq('id', params.systemId)
      .maybeSingle()
    if (sistema) {
      const version = (data as { data?: { version?: number } } | null)?.data?.version
      await insertAiSystemHistoryEvents(fluxion, [{
        ai_system_id: params.systemId,
        organization_id: sistema.organization_id,
        event_type: 'classification_reconciled',
        event_title: 'Clasificación AI Act conciliada',
        event_summary: `Queda vigente la clasificación${version ? ` v${version}` : ''}: ${sistema.aiact_risk_basis ?? sistema.aiact_risk_level}.`,
        payload: { version: version ?? null, risk_level: sistema.aiact_risk_level, event_id: body?.event_id ?? null },
        actor_user_id: user.id,
      }])
      // B27: la clasificación conciliada puede abrir o completar la tarea «Cesar el uso».
      await syncCeaseUseTasks(sistema.organization_id, [params.systemId])
    }
  } catch (e) {
    console.error('[reconcile] historial (no bloqueante):', e)
  }

  // Exclusiones: la misma regla que en la ficha, con aprobación si una política
  // la gobierna (DP-07). De una en una, para que un fallo no arrastre al resto; la
  // que falla se queda Pendiente y se avisa.
  const pedidas = (data as { data?: { exclusions?: RequestedExclusion[] } } | null)?.data?.exclusions ?? []
  const failed: string[] = []
  let pendingApproval = 0
  for (const e of pedidas) {
    try {
      const result = await excluirBrechas({
        fluxion: createFluxionClient(),
        organizationId: profile.organization_id,
        profileId: profile.id,
        gaps: [{ gapKey: `normativo:${e.obligation_id}`, gapLayer: 'normativo', gapSourceId: e.obligation_id, gapTitle: e.label }],
        disposition: 'not_applicable',
        rationale: e.rationale,
        expiresAt: null,
        actorUserId: user.id,
      })
      if ('error' in result) {
        console.error(`[reconcile] exclusión de ${e.code}:`, result.error)
        failed.push(e.label)
      } else {
        pendingApproval += result.pending
      }
    } catch (err) {
      console.error(`[reconcile] exclusión de ${e.code}:`, err)
      failed.push(e.label)
    }
  }

  return NextResponse.json({ ...data, exclusions: { pendingApproval, failed } })
}
