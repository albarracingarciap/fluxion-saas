/**
 * Procedimientos del sistema de gestión (C-25; ISO/IEC 42001, §7.5, A.6.1.3 y
 * A.9.2).
 *
 * «Desarrollo responsable» y «Uso responsable» son documentos de los que hay
 * uno, como la Política de IA. De «Procedimiento» hay tantos como haga falta:
 * cada uno es una serie (`documents.series_id`) con su nombre y sus versiones.
 *
 * Módulo puro.
 */

export const PROCEDURE_KEY = 'procedure'
export const ORG_DOCUMENTS_HREF = '/plantillas/sgai-iso42001/documentos'

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i

/** ¿La serie corresponde a la plantilla? Solo los procedimientos la llevan. */
export const isValidSeries = (key: string, seriesId: string | null): boolean =>
  key === PROCEDURE_KEY ? seriesId !== null && UUID.test(seriesId) : seriesId === null

export const orgDocumentHref = (key: string, seriesId: string | null = null): string =>
  `${ORG_DOCUMENTS_HREF}/${key}${seriesId ? `/${seriesId}` : ''}`

export const PROCEDURE_NAME_MAX = 120

/** Nombre limpio de un procedimiento, o por qué no vale. `taken`: los de los demás no retirados. */
export function procedureName(input: string, taken: readonly string[]): { name: string } | { error: string } {
  const name = input.trim().replace(/\s+/g, ' ')
  if (!name) return { error: 'Escribe el nombre del procedimiento.' }
  if (name.length > PROCEDURE_NAME_MAX) return { error: `El nombre no puede pasar de ${PROCEDURE_NAME_MAX} caracteres.` }
  const igual = (t: string) => t.localeCompare(name, 'es', { sensitivity: 'base' }) === 0
  if (taken.some(igual)) return { error: 'Ya hay un procedimiento con ese nombre.' }
  return { name }
}

type Version = { series_id: string | null; version: number }

/** Las versiones de cada procedimiento, de la más reciente a la más antigua. */
export function groupBySeries<T extends Version>(rows: readonly T[]): Array<{ seriesId: string; versions: T[] }> {
  const series = new Map<string, T[]>()
  for (const r of rows) if (r.series_id) series.set(r.series_id, [...(series.get(r.series_id) ?? []), r])
  return Array.from(series, ([seriesId, v]) => ({ seriesId, versions: v.sort((a, b) => b.version - a.version) }))
}

// ── Texto de partida ────────────────────────────────────────────────────────

const lista = (l: readonly string[]) => l.map((x) => `- ${x}`).join('\n')

/**
 * Solo en los apartados que describen lo que la aplicación ya hace. Los demás
 * empiezan vacíos, con su guía. La organización lo revisa y lo adapta.
 */
export const PROCEDURE_STARTERS: Record<string, Record<string, string>> = {
  responsible_development: {
    'DSA.2.1': [
      'Cada sistema de IA sigue estos pasos, que quedan registrados en CompaaS IA:',
      lista([
        'Registrar: alta en el inventario con su finalidad, quién lo usa y quién responde de él.',
        'Clasificar: nivel de riesgo según el AI Act y papel de la organización.',
        'Obligaciones: aceptación de las que aplican o exclusión justificada.',
        'Evaluar riesgos: valoración de los modos de fallo y evaluación de impacto (AISIA).',
        'Tratar: plan de tratamiento, con responsables y plazos.',
        'Documentar: documentos que se exigen al sistema según su clasificación.',
        'Vigente: seguimiento de evidencias, revisiones, incidentes y cambios.',
      ]),
    ].join('\n'),
    'DSA.2.2': [
      'Un paso se da por terminado cuando se cumple lo siguiente:',
      lista([
        'Clasificar: la clasificación está confirmada.',
        'Obligaciones: todas están aceptadas o excluidas con su justificación.',
        'Evaluar riesgos: la evaluación de riesgos está aprobada.',
        'Tratar: el plan está aprobado, sus mitigaciones están cerradas con evidencia y ningún modo de fallo de severidad 9 o más queda sin acción.',
        'Documentar: la AISIA y los documentos exigidos están aprobados.',
      ]),
    ].join('\n'),
  },
  responsible_use: {
    'USO.2.1': lista([
      'Quien quiera usar un sistema de IA nuevo rellena el cuestionario preliminar en CompaaS IA, con la finalidad, los datos y las personas afectadas.',
      'El resultado da una clasificación preliminar según el AI Act. Un uso prohibido no se autoriza.',
      'Si se sigue adelante, el sistema se da de alta en el inventario con un responsable y se confirma su clasificación.',
      'El uso empieza cuando sus riesgos se han evaluado y tratado y se han aprobado los documentos que se le exigen.',
    ]),
    'USO.3.1': lista([
      'Los sistemas de alto riesgo tienen una persona responsable de la supervisión humana, designada en la ficha del sistema, y puede haber una suplente.',
      'La ficha recoge su competencia, su formación y su autoridad, y las medidas de supervisión del sistema.',
      'Quien supervisa puede no usar, modificar o anular lo que propone el sistema. Estas decisiones se registran y se revisan periódicamente.',
    ]),
    'USO.3.2': lista([
      'Quien detecta un incidente lo comunica y se registra en CompaaS IA, con su descripción, su gravedad y el sistema afectado.',
      'El responsable del sistema lo analiza y decide las medidas. Si es grave, se notifica a la autoridad dentro del plazo que corresponda.',
      'Si seguir usando el sistema supone un riesgo, se suspende su uso en la ficha, con el motivo, y se avisa a quien proceda.',
      'El uso se reanuda cuando se deja constancia de por qué se puede reanudar.',
    ]),
  },
}

/** Aviso de la pantalla antes de empezar cada documento con texto de partida. */
export const PROCEDURE_STARTER_NOTES: Record<string, string> = {
  responsible_development: 'Las fases y los criterios de paso empiezan con un texto de partida, el recorrido que sigue la aplicación, que tienes que revisar y adaptar a la organización.',
  responsible_use: 'La solicitud de un uso, la supervisión humana y los incidentes empiezan con un texto de partida, lo que cubre la aplicación, que tienes que revisar y adaptar a la organización.',
}
