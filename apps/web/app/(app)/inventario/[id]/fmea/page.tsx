import Link from 'next/link';
import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { notFound, redirect } from 'next/navigation';

import { canStartFmeaEvaluation } from '@/lib/auth/roles-flujo';
import { findActiveFmeaEvaluation, loadFmeaSeed, requireFmeaContext, type FmeaEvaluationOpenResult } from '@/lib/fmea/data';

import { StartEvaluationButton } from './start-evaluation-button';

type FmeaEntryPageProps = {
  params: { id: string };
  searchParams?: { item?: string };
};

export default async function FmeaEntryPage({ params, searchParams }: FmeaEntryPageProps) {
  const { fluxion, membership } = await requireFmeaContext();

  const { data: system } = await fluxion
    .from('ai_systems')
    .select('id, name')
    .eq('organization_id', membership.organization_id)
    .eq('id', params.id)
    .maybeSingle();

  if (!system) notFound();

  // Abrir la página no crea nada: sin evaluación, se ofrece iniciarla.
  const scope = { organizationId: membership.organization_id, aiSystemId: params.id };
  const active = await findActiveFmeaEvaluation(scope);
  const seed = active.evaluationId || active.error ? null : await loadFmeaSeed(scope);
  const result: FmeaEvaluationOpenResult = seed && !seed.ok
    ? seed.result
    : { evaluationId: active.evaluationId, created: false, missingFailureModes: false, error: active.error };

  if (result.error) {
    return (
      <div className="max-w-3xl mx-auto w-full animate-fadein pb-10">
        <div className="mb-6 flex items-center gap-2 text-[12px] font-plex text-lttm uppercase tracking-wider">
          <Link href={`/inventario/${params.id}`} className="flex items-center gap-1.5 hover:text-brand-cyan transition-colors">
            <ArrowLeft size={14} className="text-lttm" />
            <span>Volver al sistema</span>
          </Link>
        </div>

        <div className="bg-ltcard border border-ltb rounded-[14px] shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-8">
          <div
            className={`w-14 h-14 rounded-full border flex items-center justify-center mb-5 ${
              result.missingPrioritizedModes
                ? 'bg-ordim border-orb'
                : 'bg-red-dim border-reb'
            }`}
          >
            <ShieldAlert
              className={`w-6 h-6 ${result.missingPrioritizedModes ? 'text-or' : 'text-re'}`}
            />
          </div>
          <h1 className="font-fraunces text-3xl font-semibold text-ltt mb-3">No se pudo abrir la evaluación FMEA</h1>
          <p className="font-sora text-[14px] text-ltt2 leading-relaxed">
            {result.error}
          </p>
          {result.missingPrioritizedModes ? (
            <div className="mt-5">
              <Link
                href={`/inventario/${params.id}`}
                className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-br from-[#00adef] to-[#33c3f5] text-white rounded-[8px] font-sora text-[12.5px] font-medium transition-all hover:-translate-y-[1px] hover:shadow-[0_4px_18px_rgba(0,173,239,0.28)] shadow-[0_2px_12px_rgba(0,173,239,0.18)] border-none"
              >
                Volver al sistema
              </Link>
            </div>
          ) : null}
        </div>
      </div>
    );
  }

  if (result.missingFailureModes) {
    return (
      <div className="max-w-3xl mx-auto w-full animate-fadein pb-10">
        <div className="mb-6 flex items-center gap-2 text-[12px] font-plex text-lttm uppercase tracking-wider">
          <Link href={`/inventario/${params.id}`} className="flex items-center gap-1.5 hover:text-brand-cyan transition-colors">
            <ArrowLeft size={14} className="text-lttm" />
            <span>Volver al sistema</span>
          </Link>
        </div>

        <div className="bg-ltcard border border-ltb rounded-[14px] shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-8">
          <div className="w-14 h-14 rounded-full bg-cyan-dim border border-cyan-border flex items-center justify-center mb-5">
            <ShieldAlert className="w-6 h-6 text-brand-cyan" />
          </div>
          <h1 className="font-fraunces text-3xl font-semibold text-ltt mb-3">Activa antes los modos de fallo</h1>
          <p className="font-sora text-[14px] text-ltt2 leading-relaxed mb-5">
            La evaluación FMEA de <span className="font-semibold text-ltt">{system.name}</span> se construye a partir del subconjunto de modos de fallo activados para este sistema.
            Primero activa esos modos desde la pestaña correspondiente y después vuelve a esta pantalla.
          </p>
          <Link
            href={`/inventario/${params.id}`}
            className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-br from-[#00adef] to-[#33c3f5] text-white rounded-[8px] font-sora text-[12.5px] font-medium transition-all hover:-translate-y-[1px] hover:shadow-[0_4px_18px_rgba(0,173,239,0.28)] shadow-[0_2px_12px_rgba(0,173,239,0.18)] border-none"
          >
            Volver al sistema
          </Link>
        </div>
      </div>
    );
  }

  if (seed?.ok) {
    const modes = seed.regulatoryRows.length;
    return (
      <div className="max-w-3xl mx-auto w-full animate-fadein pb-10">
        <div className="mb-6 flex items-center gap-2 text-[12px] font-plex text-lttm uppercase tracking-wider">
          <Link href={`/inventario/${params.id}`} className="flex items-center gap-1.5 hover:text-brand-cyan transition-colors">
            <ArrowLeft size={14} className="text-lttm" />
            <span>Volver al sistema</span>
          </Link>
        </div>

        <div className="bg-ltcard border border-ltb rounded-[14px] shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-8">
          <div className="w-14 h-14 rounded-full bg-cyan-dim border border-cyan-border flex items-center justify-center mb-5">
            <ShieldAlert className="w-6 h-6 text-brand-cyan" />
          </div>
          <h1 className="font-fraunces text-3xl font-semibold text-ltt mb-3">Evaluación de riesgos sin iniciar</h1>
          <p className="font-sora text-[14px] text-ltt2 leading-relaxed mb-5">
            <span className="font-semibold text-ltt">{system.name}</span> tiene{' '}
            {modes === 1 ? '1 modo de fallo priorizado' : `${modes} modos de fallo priorizados`} para evaluar. Al iniciarla se
            crea la versión 1, en borrador.
          </p>
          {canStartFmeaEvaluation(membership) ? (
            <StartEvaluationButton systemId={params.id} />
          ) : (
            <p className="font-sora text-[13px] text-lttm">Tu rol permite consultarla cuando esté iniciada, pero no iniciarla.</p>
          )}
        </div>
      </div>
    );
  }

  if (!result.evaluationId) notFound();

  const requestedItem = searchParams?.item;

  if (requestedItem) {
    redirect(`/inventario/${params.id}/fmea/${result.evaluationId}/evaluar?item=${encodeURIComponent(requestedItem)}`);
  }

  const { data: treatmentPlan } = await fluxion
    .from('treatment_plans')
    .select('id')
    .eq('organization_id', membership.organization_id)
    .eq('system_id', params.id)
    .eq('evaluation_id', result.evaluationId)
    .maybeSingle();

  if (treatmentPlan) {
    redirect(`/inventario/${params.id}/fmea/${result.evaluationId}/plan`);
  }

  redirect(`/inventario/${params.id}/fmea/${result.evaluationId}/evaluar`);
}
