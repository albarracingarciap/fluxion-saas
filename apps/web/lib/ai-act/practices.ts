/**
 * Volver a preguntar por las prácticas prohibidas que se incorporan al catálogo
 * después de que alguien haya respondido (C-32). Módulo puro.
 *
 * Principio 6: sin respuesta no es «no». Un «Ninguna de las anteriores» solo
 * vale para las prácticas que estaban en la lista cuando se marcó. Para las
 * demás hay que preguntar otra vez, sin perder lo ya respondido.
 */
import { PROHIBITED_PRACTICES } from './catalog'
import type { AiActInputs, AiActResult, ProhibitedPractice } from './types'

/**
 * Prácticas por las que se preguntaba cuando se creó este mecanismo. Toda
 * respuesta guardada las cubre. LISTA CERRADA: una práctica nueva no se añade
 * aquí, solo al catálogo; así se vuelve a preguntar por ella.
 */
const PRACTICAS_INICIALES: ReadonlySet<string> = new Set([
  'subliminal', 'vulnerabilidades', 'scoring_social', 'riesgo_delito',
  'scraping_facial', 'emociones', 'categorizacion_biometrica', 'rbi_tiempo_real',
])

/** Regla del motor: hay prácticas incorporadas después y sin confirmar. */
export const RULE_UNCONFIRMED_PRACTICES = 'RN-P13'

/** Prácticas del catálogo incorporadas después de las iniciales. */
export function addedPractices(): ProhibitedPractice[] {
  return (Object.keys(PROHIBITED_PRACTICES) as ProhibitedPractice[]).filter((p) => !PRACTICAS_INICIALES.has(p))
}

/** Prácticas por las que falta preguntar: ni marcadas ni confirmadas. */
export function unconfirmedPractices(
  prohibited: { practices: readonly string[]; confirmed?: readonly string[] } | null | undefined,
): ProhibitedPractice[] {
  // Sin responder: la pregunta entera está pendiente (RN-V01), no solo las nuevas.
  if (!prohibited) return []
  return addedPractices().filter((p) => !prohibited.practices.includes(p) && !(prohibited.confirmed ?? []).includes(p))
}

/** ¿La clasificación está a la espera de confirmar prácticas nuevas? */
export function awaitsPracticeConfirmation(result: Pick<AiActResult, 'warnings'>): boolean {
  return result.warnings.some((w) => w.rule === RULE_UNCONFIRMED_PRACTICES)
}

/** JSON con las claves ordenadas, para comparar sin depender del orden. */
function jsonEstable(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(jsonEstable).join(',')}]`
  if (v && typeof v === 'object') {
    return `{${Object.keys(v as Record<string, unknown>).sort()
      .map((k) => `${JSON.stringify(k)}:${jsonEstable((v as Record<string, unknown>)[k])}`).join(',')}}`
  }
  return JSON.stringify(v ?? null)
}

const sinConfirmaciones = (i: AiActInputs): AiActInputs =>
  i.prohibited ? { ...i, prohibited: { practices: i.prohibited.practices, exceptions: i.prohibited.exceptions } } : i

/**
 * ¿Son los mismos supuestos? Confirmar que una práctica nueva no se da no
 * cambia lo que hace el sistema, así que no cuenta como cambio.
 */
export function sameAiActInputs(a: AiActInputs, b: AiActInputs): boolean {
  return jsonEstable(sinConfirmaciones(a)) === jsonEstable(sinConfirmaciones(b))
}

/** Respuesta de las rutas de reclasificación cuando falta la confirmación. */
export const CONFIRM_PRACTICES_FIRST =
  'Hay prácticas prohibidas incorporadas después de responder a los supuestos AI Act. '
  + 'Confírmalas en Editar la ficha (paso 3, «Supuestos AI Act») y vuelve a clasificar.'
