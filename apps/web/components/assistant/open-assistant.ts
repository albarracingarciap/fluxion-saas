/** Evento con el que cualquier pantalla abre el Asistente SGAI. */
export const OPEN_ASSISTANT_EVENT = 'compaas:abrir-asistente'

export function openAssistant(): void {
  window.dispatchEvent(new Event(OPEN_ASSISTANT_EVENT))
}
