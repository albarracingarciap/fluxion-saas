/**
 * Revisiones pendientes como filtro de Planes. Los filtros de la lista se
 * aplican también a las revisiones, a través del plan de cada una.
 *
 * Una revisión puede ser de un plan que la lista no carga (los reemplazados
 * están ocultos): se enseña mientras no haya otro filtro, para que la cuenta
 * coincida con la del aviso y ninguna se pierda.
 */
export function reviewsForPlans<T extends { plan_id: string }>(
  reviews: readonly T[],
  loadedPlans: ReadonlyArray<{ id: string }>,
  visiblePlans: ReadonlyArray<{ id: string }>,
  hasFilters: boolean
): T[] {
  const loaded = new Set(loadedPlans.map((p) => p.id))
  const visible = new Set(visiblePlans.map((p) => p.id))
  return reviews.filter((r) => (loaded.has(r.plan_id) ? visible.has(r.plan_id) : !hasFilters))
}
