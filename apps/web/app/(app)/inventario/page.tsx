import { createClient } from '@/lib/supabase/server'
import { createFluxionClient } from '@/lib/supabase/fluxion'
import Link from 'next/link'
import { Plus, AlertTriangle } from 'lucide-react'
import { loadSystemStages } from '@/lib/evaluation-status/load'
import { stageProgress } from '@/lib/evaluation-status/stages'
import { SystemsTable, type AiSystemRow } from './systems-table-client'
import { redirect } from 'next/navigation'

// ─── Page ────────────────────────────────────────────────────────────────────

export default async function InventarioPage() {
  const supabase = createClient()
  const fluxion = createFluxionClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: membership, error: memberError } = await fluxion
    .from('profiles')
    .select('organization_id')
    .eq('user_id', user.id)
    .single()

  // Only redirect to onboarding if membership truly doesn't exist (PGRST116 = no rows)
  if (!membership && memberError?.code === 'PGRST116') redirect('/onboarding')

  const orgId = membership?.organization_id

  let list: AiSystemRow[] = []
  let error = memberError

  if (orgId) {
    const [{ data, error: sysError }, { data: suspensiones }, stages] = await Promise.all([
      fluxion
        .from('ai_systems')
        .select('id, name, version, domain, status, aiact_risk_level, aiact_scope, is_gpai, ai_owner, owner_profile_id')
        .eq('organization_id', orgId)
        .order('created_at', { ascending: false }),
      // Uso suspendido (B25a): marca aparte del estado.
      fluxion
        .from('system_use_suspensions')
        .select('ai_system_id')
        .eq('organization_id', orgId)
        .is('resumed_at', null),
      // Paso actual y lo que falta: el mismo cálculo que la ficha y que Inicio.
      loadSystemStages(fluxion, orgId),
    ])
    const suspendidos = new Set((suspensiones ?? []).map((r: { ai_system_id: string }) => r.ai_system_id))
    const progresos = new Map(stages.map((r) => [r.id, stageProgress(r.stage)]))

    // Responsable designado en la ficha; si no hay, el texto libre del equipo.
    const idsResponsables = Array.from(new Set((data ?? []).map((s) => s.owner_profile_id as string | null).filter((v): v is string => Boolean(v))))
    const { data: responsables } = idsResponsables.length
      ? await fluxion.from('profiles').select('id, full_name').eq('organization_id', orgId).in('id', idsResponsables)
      : { data: [] as Array<{ id: string; full_name: string | null }> }
    const nombres = new Map((responsables ?? []).map((p) => [p.id as string, p.full_name as string | null]))

    list = (data ?? []).map(({ owner_profile_id, ai_owner, ...s }) => ({
      ...s,
      owner: nombres.get(owner_profile_id) || ai_owner || null,
      use_suspended: suspendidos.has(s.id),
      progress: progresos.get(s.id) ?? null,
    }))
    error = sysError
  }

  return (
    <div className="flex flex-col space-y-[22px] max-w-[1280px] w-full animate-fadein mx-auto">

      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-sora font-bold text-[30px] leading-tight text-ltt">Sistemas de IA</h1>
          <p className="font-sora text-[14px] text-ltt2 mt-1.5 max-w-[680px]">
            Cada sistema recorre los mismos siete pasos del Reglamento de IA (AI Act). Ábrelo para seguir donde se quedó.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/cuestionario-preliminar"
            className="flex items-center gap-2 px-4 py-2.5 rounded-[9px] font-sora font-medium text-[13px] bg-ltcard hover:bg-ltbg border border-ltb text-ltt2 transition-colors"
          >
            Empezar con un cuestionario
          </Link>
          <Link
            href="/inventario/nuevo"
            className="flex items-center gap-2 px-4 py-2.5 rounded-[9px] font-sora font-medium text-[13px] text-white bg-gradient-to-r from-brand-cyan to-brand-blue shadow-[0_2px_12px_#00adef30] hover:shadow-[0_4px_18px_#00adef45] hover:-translate-y-px transition-all"
          >
            <Plus size={15} strokeWidth={2.5} />
            Nuevo sistema
          </Link>
        </div>
      </header>

      {/* ── Table Card ────────────────────────────────────────── */}
      {!(error && list.length === 0) && <SystemsTable list={list} />}

      {/* Error state */}
      {error && (
        <div className="flex items-center gap-3 p-4 rounded-[10px] bg-red-dim border border-reb text-re font-sora text-[13px]">
          <AlertTriangle size={16} />
          Error cargando sistemas: {error.message}
        </div>
      )}
    </div>
  )
}

