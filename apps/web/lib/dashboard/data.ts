import { loadSystemStages } from '@/lib/evaluation-status/load';
import { nextStepCard } from '@/lib/evaluation-status/stages';
import { buildGapsData } from '@/lib/gaps/data';
import { averageCompliance, obligationStatuses, summarizeObligations } from '@/lib/obligations/summary';
import { createComplianceClient } from '@/lib/supabase/compliance';
import { createFluxionClient, createAdminFluxionClient } from '@/lib/supabase/fluxion';

type DashboardSystemRow = {
  id: string;
  name: string;
  internal_id: string | null;
  status: string;
  domain: string;
  aiact_risk_level: string;
  aiact_obligations: string[] | null;
  iso_42001_score: number | null;
  created_at: string;
  updated_at: string;
};

type DashboardObligationRow = {
  ai_system_id: string;
  title: string;
  status: string;
};

type DashboardEvidenceRow = {
  ai_system_id: string;
  status: string;
  expires_at: string | null;
  owner_user_id: string | null;
};

type DashboardFailureModeRow = {
  ai_system_id: string;
  failure_mode_id: string;
  priority_status: 'pending_review' | 'prioritized' | 'monitoring' | 'dismissed';
  priority_score: number | null;
};

type DashboardFmeaRow = {
  system_id: string;
  state: string;
  created_at: string;
};

type DashboardPlanRow = {
  system_id: string;
  status: string;
  created_at: string;
};

type DashboardFailureModeCatalogRow = {
  id: string;
  code: string;
  name: string;
  subcategoria: string | null;
};

function classifyPillar(title: string) {
  const normalized = title.toLowerCase();
  if (normalized.includes('document') || normalized.includes('art. 11') || normalized.includes('art. 12')) {
    return 'documentacion';
  }
  if (normalized.includes('supervisión') || normalized.includes('supervision') || normalized.includes('art. 14')) {
    return 'supervision';
  }
  if (normalized.includes('transpar') || normalized.includes('art. 13')) {
    return 'transparencia';
  }
  return 'gobernanza';
}

export async function buildDashboardData(organizationId: string) {
  const fluxion = createFluxionClient();
  const compliance = createComplianceClient();
  const adminFluxion = createAdminFluxionClient();

  const [
    systemsResult,
    obligationsResult,
    evidencesResult,
    failureModesResult,
    fmeaResult,
    planResult,
    soaControlsResult,
    soaMetadataResult,
    gapsData,
  ] = await Promise.all([
    fluxion
      .from('ai_systems')
      .select(`
        id,
        name,
        internal_id,
        status,
        domain,
        aiact_risk_level,
        aiact_obligations,
        iso_42001_score,
        created_at,
        updated_at
      `)
      .eq('organization_id', organizationId)
      .order('created_at', { ascending: false }),
    fluxion
      .from('system_obligations')
      .select('ai_system_id, title, status')
      .eq('organization_id', organizationId)
      .eq('source_framework', 'AI_ACT')
      .is('archived_at', null),
    fluxion
      .from('system_evidences')
      .select('ai_system_id, status, expires_at, owner_user_id')
      .eq('organization_id', organizationId),
    fluxion
      .from('system_failure_modes')
      .select('ai_system_id, failure_mode_id, priority_status, priority_score')
      .eq('organization_id', organizationId),
    fluxion
      .from('fmea_evaluations')
      .select('system_id, state, created_at')
      .eq('organization_id', organizationId),
    fluxion
      .from('treatment_plans')
      .select('system_id, status, created_at')
      .eq('organization_id', organizationId),
    adminFluxion
      .from('organization_soa_controls')
      .select('is_applicable, status')
      .eq('organization_id', organizationId),
    adminFluxion
      .from('organization_soa_metadata')
      .select('lifecycle_status, version')
      .eq('organization_id', organizationId)
      .maybeSingle(),
    // Los mismos gaps que la vista Gaps. Si fallan, el Dashboard sigue y la
    // cifra se muestra como «—», no como 0.
    buildGapsData(organizationId).catch((error) => {
      console.error('[dashboard] no se pudieron cargar los gaps:', error);
      return null;
    }),
  ]);

  if (systemsResult.error) {
    throw new Error(`No se pudieron cargar los sistemas: ${systemsResult.error.message}`);
  }

  const systems = (systemsResult.data ?? []) as DashboardSystemRow[];
  const obligations = (obligationsResult.data ?? []) as DashboardObligationRow[];
  const evidences = (evidencesResult.data ?? []) as DashboardEvidenceRow[];
  const failureModes = (failureModesResult.data ?? []) as DashboardFailureModeRow[];
  const fmeaRows = (fmeaResult.data ?? []) as DashboardFmeaRow[];
  const planRows = (planResult.data ?? []) as DashboardPlanRow[];

  // SoA KPIs
  const soaControls = (soaControlsResult.data ?? []) as { is_applicable: boolean; status: string }[];
  const soaMetadata = soaMetadataResult.data as { lifecycle_status: string; version: string } | null;
  const soaApplicable = soaControls.filter((c) => c.is_applicable);
  const soaImplemented = soaApplicable.filter((c) => c.status === 'implemented' || c.status === 'externalized');
  const soaKpis = soaControls.length > 0
    ? {
        totalControls: soaControls.length,
        applicableCount: soaApplicable.length,
        implementedCount: soaImplemented.length,
        // «En progreso» como en la propia Declaración: lo no iniciado va aparte.
        inProgressCount: soaApplicable.filter((c) => c.status === 'in_progress' || c.status === 'planned').length,
        notStartedCount: soaApplicable.filter((c) => c.status === 'not_started').length,
        completionPct: soaApplicable.length > 0
          ? Math.round((soaImplemented.length / soaApplicable.length) * 100)
          : 0,
        lifecycleStatus: soaMetadata?.lifecycle_status ?? 'draft',
        version: soaMetadata?.version ?? '1.0',
      }
    : null;

  const obligationsBySystem = new Map<string, DashboardObligationRow[]>();
  for (const row of obligations) {
    const current = obligationsBySystem.get(row.ai_system_id) ?? [];
    current.push(row);
    obligationsBySystem.set(row.ai_system_id, current);
  }

  // Mismo cálculo que la ficha del sistema.
  const systemCompliance = new Map<string, number | null>();
  for (const system of systems) {
    const estados = obligationStatuses(obligationsBySystem.get(system.id) ?? [], system.aiact_obligations);
    systemCompliance.set(system.id, summarizeObligations(estados).compliance);
  }

  const systemsHealth = systems.map((system) => {
    const compliancePercent = systemCompliance.get(system.id) ?? null;
    const evidenceRows = evidences.filter((row) => row.ai_system_id === system.id);
    const pendingEvidenceCount = evidenceRows.filter((row) => ['draft', 'pending_review'].includes(row.status)).length;
    const systemGaps = gapsData?.gaps.filter((gap) => gap.system_id === system.id) ?? null;
    const gapCount = systemGaps?.length ?? null;
    const criticalGapCount = systemGaps?.filter((gap) => gap.severity === 'critico').length ?? null;
    const latestFmea = [...fmeaRows]
      .filter((row) => row.system_id === system.id)
      .sort((left, right) => right.created_at.localeCompare(left.created_at))[0];
    const latestPlan = [...planRows]
      .filter((row) => row.system_id === system.id)
      .sort((left, right) => right.created_at.localeCompare(left.created_at))[0];

    let workflowLabel = 'Sin evaluación';
    if (latestPlan?.status === 'draft') workflowLabel = 'Plan en borrador';
    else if (latestPlan?.status === 'in_review') workflowLabel = 'Plan en aprobación';
    else if (latestFmea?.state === 'draft') workflowLabel = 'FMEA en borrador';
    else if (latestFmea?.state === 'in_review') workflowLabel = 'FMEA en revisión';
    // Evaluación aprobada (B07): plan en ejecución o evaluación vigente.
    else if (latestPlan?.status === 'approved' || latestPlan?.status === 'in_progress') workflowLabel = 'Plan en ejecución';
    else if (latestFmea?.state === 'approved') workflowLabel = 'Evaluación vigente';

    return {
      ...system,
      compliancePercent,
      gapCount,
      criticalGapCount,
      pendingEvidenceCount,
      workflowLabel,
    };
  });

  // Los retirados no cuentan, como en el inventario.
  const activeSystems = systems.filter((system) => system.status !== 'retirado');
  const complianceGlobal = averageCompliance(activeSystems.map((system) => systemCompliance.get(system.id) ?? null));

  const isoScores = systems.map((system) => system.iso_42001_score).filter((value): value is number => value !== null);
  const isoAverage = isoScores.length
    ? Math.round(isoScores.reduce((acc, value) => acc + value, 0) / isoScores.length)
    : null;

  const pillarBuckets = {
    documentacion: [] as string[],
    supervision: [] as string[],
    transparencia: [] as string[],
    gobernanza: [] as string[],
  };

  const activeIds = new Set(activeSystems.map((system) => system.id));
  for (const row of obligations) {
    if (!activeIds.has(row.ai_system_id)) continue;
    pillarBuckets[classifyPillar(row.title)].push(row.status);
  }

  const pillarSummary = {
    documentacion: summarizeObligations(pillarBuckets.documentacion).compliance,
    supervision: summarizeObligations(pillarBuckets.supervision).compliance,
    transparencia: summarizeObligations(pillarBuckets.transparencia).compliance,
    gobernanza: summarizeObligations(pillarBuckets.gobernanza).compliance,
  };

  const failureModeIds = Array.from(new Set(failureModes.map((row) => row.failure_mode_id)));
  // Por lotes: un sistema activa cerca de 300 modos y varios sistemas suman
  // mas. `.in()` los mete todos en la URL y por encima de ~8 KB Kong rechaza la
  // peticion entera, dejando el dashboard sin nombres de modo y sin error
  // visible. Mismo fallo que tenian el grafo causal y la ficha del sistema.
  const LOTE = 100;
  const failureModeMap = new Map<string, DashboardFailureModeCatalogRow>();

  for (let i = 0; i < failureModeIds.length; i += LOTE) {
    const lote = failureModeIds.slice(i, i + LOTE);
    const { data, error } = await compliance
      .from('failure_modes')
      .select('id, code, name, subcategoria')
      .in('id', lote);

    if (error) {
      console.error('[dashboard] no se pudo leer el catalogo de modos:', error);
      continue;
    }

    for (const row of (data ?? []) as DashboardFailureModeCatalogRow[]) {
      failureModeMap.set(row.id, row);
    }
  }

  const prioritizedModes = failureModes.filter((row) => row.priority_status === 'prioritized');

  const topRiskSubcategories = Object.entries(
    prioritizedModes.reduce<Record<string, { score: number; count: number }>>((acc, row) => {
      const catalog = failureModeMap.get(row.failure_mode_id);
      const key = catalog?.subcategoria ?? 'Sin subcategoría';
      const current = acc[key] ?? { score: 0, count: 0 };
      current.score += row.priority_score ?? 0;
      current.count += 1;
      acc[key] = current;
      return acc;
    }, {})
  )
    .map(([label, value]) => ({ label, score: value.score, count: value.count }))
    .sort((left, right) => right.score - left.score || right.count - left.count)
    .slice(0, 5);

  const topCriticalFailureModes = Object.entries(
    prioritizedModes.reduce<Record<string, { code: string; name: string; maxScore: number; systems: Set<string> }>>(
      (acc, row) => {
        const catalog = failureModeMap.get(row.failure_mode_id);
        if (!catalog) return acc;
        const current = acc[row.failure_mode_id] ?? {
          code: catalog.code,
          name: catalog.name,
          maxScore: row.priority_score ?? 0,
          systems: new Set<string>(),
        };
        current.maxScore = Math.max(current.maxScore, row.priority_score ?? 0);
        current.systems.add(row.ai_system_id);
        acc[row.failure_mode_id] = current;
        return acc;
      },
      {}
    )
  )
    .map(([, value]) => ({
      code: value.code,
      name: value.name,
      maxScore: value.maxScore,
      systemsAffected: value.systems.size,
    }))
    .sort((left, right) => right.maxScore - left.maxScore || right.systemsAffected - left.systemsAffected)
    .slice(0, 5);

  const recentSystems = [...systemsHealth]
    .sort((left, right) => right.created_at.localeCompare(left.created_at))
    .slice(0, 5);

  // Siguiente paso a partir de las etapas de DP-02 (B18a): sustituye la
  // cascada propia del Dashboard.
  const nextStep = nextStepCard(await loadSystemStages(fluxion, organizationId));

  const kpis = {
    complianceGlobal,
    criticalGaps: gapsData?.summary.critico ?? null,
    systemsTotal: systems.length,
    systemsProduction: systems.filter((system) => system.status === 'produccion').length,
    systemsHighRisk: activeSystems.filter((system) => ['high', 'prohibited'].includes(system.aiact_risk_level)).length,
    evidencesValid: evidences.filter((row) => row.status === 'valid').length,
    evidencesPending: evidences.filter((row) => ['draft', 'pending_review'].includes(row.status)).length,
    evidencesExpired: evidences.filter((row) => row.status === 'expired').length,
    evidencesExpiringSoon: evidences.filter((row) => {
      if (!row.expires_at || row.status === 'expired') return false;
      const diff = Math.ceil((new Date(row.expires_at).getTime() - Date.now()) / 86400000);
      return diff >= 0 && diff <= 30;
    }).length,
    evidencesNoOwner: evidences.filter((row) => !row.owner_user_id).length,
    isoAverage,
  };

  return {
    systems,
    systemsHealth: [...systemsHealth].sort((left, right) => {
      const criticos = (right.criticalGapCount ?? 0) - (left.criticalGapCount ?? 0);
      if (criticos !== 0) return criticos;
      const leftRisk = ['high', 'prohibited'].includes(left.aiact_risk_level) ? 1 : 0;
      const rightRisk = ['high', 'prohibited'].includes(right.aiact_risk_level) ? 1 : 0;
      if (rightRisk !== leftRisk) return rightRisk - leftRisk;
      // Sin obligaciones exigibles no hay nada que atender: al final.
      const cumplimiento = (left.compliancePercent ?? 101) - (right.compliancePercent ?? 101);
      if (cumplimiento !== 0) return cumplimiento;
      const leftProd = left.status === 'produccion' ? 1 : 0;
      const rightProd = right.status === 'produccion' ? 1 : 0;
      return rightProd - leftProd;
    }),
    recentSystems,
    nextStep,
    kpis,
    pillarSummary,
    topRiskSubcategories,
    topCriticalFailureModes,
    hasRiskAnalytics: prioritizedModes.length > 0,
    soaKpis,
  };
}
