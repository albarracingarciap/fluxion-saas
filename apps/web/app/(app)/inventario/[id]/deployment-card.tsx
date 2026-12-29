import Link from 'next/link';
import { CheckCircle2, Circle, ShieldCheck } from 'lucide-react';

import type { DeploymentPlan } from '@/lib/evaluation-status/deployment';

/** Declaración de Aplicabilidad: requisito de la organización (DP-02). */
export type StageOrganization = { soaApproved: boolean; inScope: boolean };

/**
 * Lo que acompaña al recorrido sin formar parte de él: el plan de despliegue
 * (B18b) y la Declaración de Aplicabilidad de la organización.
 */
export function DeploymentCard({
  organization,
  deployment,
}: {
  organization: StageOrganization;
  /** Solo alto riesgo con la organización como responsable del despliegue. */
  deployment: DeploymentPlan | null;
}) {
  const soaCubierta = organization.soaApproved && organization.inScope;

  return (
    <div className="bg-ltcard border border-ltb rounded-[12px] p-4">
      {deployment && (
        <div className="mb-3 pb-3 border-b border-ltb">
          <div className="flex items-center justify-between gap-2 mb-1">
            <div className={`font-sora text-[12.5px] font-semibold ${deployment.complete ? 'text-gr' : 'text-ltt'}`}>Plan de despliegue</div>
            <span className="font-plex text-[10.5px] text-lttm">
              {deployment.items.length - deployment.missing.length}/{deployment.items.length}
            </span>
          </div>
          <p className="font-sora text-[11.5px] text-lttm mb-1.5">
            Alto riesgo con la organización como responsable del despliegue: antes de pasar a Producción.
          </p>
          <ul className="flex flex-col gap-1">
            {deployment.items.map((i) => (
              <li key={i.key}>
                <Link href={i.href} className="flex items-start gap-1.5 font-sora text-[11.5px] text-ltt2 hover:text-brand-cyan transition-colors">
                  {i.done
                    ? <CheckCircle2 aria-label="Hecho" className="w-3.5 h-3.5 text-gr shrink-0 mt-px" />
                    : <Circle aria-label="Pendiente" className="w-3.5 h-3.5 text-lttm shrink-0 mt-px" />}
                  <span className={i.done ? 'text-lttm' : ''}>{i.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      <Link
        href="/plantillas/soa-iso42001"
        className="flex items-start gap-1.5 font-sora text-[11.5px] text-lttm hover:text-brand-cyan transition-colors"
      >
        <ShieldCheck className={`w-3.5 h-3.5 shrink-0 mt-px ${soaCubierta ? 'text-gr' : 'text-lttm'}`} />
        <span>
          Organización: {organization.soaApproved ? 'Declaración de Aplicabilidad aprobada' : 'Declaración de Aplicabilidad sin aprobar'}
          {' · '}{organization.inScope ? 'sistema en su alcance' : 'sistema fuera de su alcance'}
        </span>
      </Link>
    </div>
  );
}
