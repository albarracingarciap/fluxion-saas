import { redirect } from 'next/navigation';

/**
 * El resumen de envío se retiró como pantalla: el propio plan confirma el envío
 * y muestra el estado de la aprobación. Los enlaces guardados llevan al plan.
 */
export default function PlanSummaryLegacyRedirect({ params }: { params: { id: string; evaluationId: string } }) {
  redirect(`/inventario/${params.id}/fmea/${params.evaluationId}/plan`);
}
