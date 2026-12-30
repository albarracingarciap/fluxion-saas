import { redirect } from 'next/navigation';

/**
 * La clasificación se retiró como pantalla: se ve en la ficha del sistema y se
 * recalcula al editar sus datos. Los enlaces guardados llevan a la ficha.
 */
export default function ClassificationLegacyRedirect({ params }: { params: { id: string } }) {
  redirect(`/inventario/${params.id}`);
}
