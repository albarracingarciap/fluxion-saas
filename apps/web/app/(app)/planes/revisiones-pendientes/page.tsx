import { redirect } from 'next/navigation'

/** Las revisiones son un filtro de Planes. La ruta se mantiene para los enlaces guardados. */
export default function RevisionesPendientesPage() {
  redirect('/planes?reviews=1')
}
