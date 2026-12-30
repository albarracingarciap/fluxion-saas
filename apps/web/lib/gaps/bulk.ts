/** Reglas puras de las acciones en bloque de Gaps. */

export type AssignableLayer = 'normativo' | 'control' | 'caducidad'

const COLUMNAS: Record<AssignableLayer, { owner: string; due: string }> = {
  normativo: { owner: 'owner_user_id', due: 'due_date' },
  control: { owner: 'owner_id', due: 'due_date' },
  caducidad: { owner: 'owner_user_id', due: 'expires_at' },
}

/**
 * Columnas que cambian al asignar. `undefined` es «sin cambios» y no se envía;
 * `null` vacía el campo a propósito (asignación de un solo gap).
 */
export function assignmentPatch(
  layer: AssignableLayer,
  change: { ownerId?: string | null; dueDate?: string | null },
): Record<string, string | null> {
  const { owner, due } = COLUMNAS[layer]
  return {
    ...(change.ownerId !== undefined && { [owner]: change.ownerId }),
    ...(change.dueDate !== undefined && { [due]: change.dueDate }),
  }
}

/**
 * Reparte los gaps según tengan ya tarea. El mapa solo trae los que la tienen:
 * los demás no figuran, así que se mira la presencia y no un `null`.
 */
export function splitByTask<G extends { id: string }, T>(gaps: readonly G[], tasks: Readonly<Record<string, T | null | undefined>>) {
  return {
    withTask: gaps.filter((g) => Boolean(tasks[g.id])),
    toCreate: gaps.filter((g) => !tasks[g.id]),
  }
}
