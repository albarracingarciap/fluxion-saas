/**
 * Recorrido de un sistema: los siete pasos (rediseño, fase 3; DP-02, B18a).
 *
 * Registrar · Clasificar · Obligaciones · Evaluar riesgos · Tratar ·
 * Documentar · Vigente. El paso actual es el primero sin completar. Lo
 * exigible depende de la clasificación AI Act y del rol de la organización. No
 * se guarda: se calcula. Reglas validadas por el responsable el 2026-12-29:
 *   - los documentos se pueden adelantar: cuentan como hechos, pero el paso
 *     actual no salta;
 *   - si aparece algo nuevo (reclasificación, obligaciones por aceptar), el
 *     sistema vuelve a ese paso y se dice por qué;
 *   - los vencimientos no hacen retroceder: se avisan en cualquier paso;
 *   - fuera del ámbito o no es un sistema de IA: termina en Clasificar;
 *   - práctica prohibida: sin pasos, «Retirar o rediseñar»;
 *   - retirado: sin siguiente paso;
 *   - la DPIA, la ficha del modelo y la documentación del proveedor se ven en
 *     Documentar y no bloquean.
 *
 * La evaluación de riesgos se aprueba en el mismo acto que su plan (B07): por
 * eso, con la evaluación enviada, lo que falta del paso 4 lleva al plan.
 *
 * La Declaración de Aplicabilidad es un requisito de la organización: se
 * muestra, pero no cuenta para el sistema.
 *
 * Es la única fuente del recorrido de la ficha, de Inicio (`home.ts`), de la
 * lista de sistemas y del paso que muestra Evaluaciones. Módulo puro.
 */

export type StepKey = 'registrar' | 'clasificar' | 'obligaciones' | 'evaluar' | 'tratar' | 'documentar' | 'vigente'

export const STEPS: ReadonlyArray<{ key: StepKey; label: string; help: string }> = [
  { key: 'registrar', label: 'Registrar', help: 'Datos básicos del sistema: para qué sirve, quién lo usa y quién responde de él.' },
  { key: 'clasificar', label: 'Clasificar', help: 'Qué nivel de riesgo tiene según el AI Act. De ello depende todo lo que se le exige.' },
  { key: 'obligaciones', label: 'Obligaciones', help: 'Acepta las obligaciones que le aplican o exclúyelas con su justificación.' },
  { key: 'evaluar', label: 'Evaluar riesgos', help: 'Valora los modos de fallo del sistema. Los riesgos de negocio se consultan aparte y no bloquean.' },
  { key: 'tratar', label: 'Tratar', help: 'Decide qué se hace con cada riesgo y cierra las mitigaciones con su evidencia.' },
  { key: 'documentar', label: 'Documentar', help: 'Aprueba los documentos que se exigen al sistema y resuelve sus obligaciones.' },
  { key: 'vigente', label: 'Vigente', help: 'El sistema está al día mientras nada caduque ni se retrase.' },
]

export const stepNumber = (key: StepKey): number => STEPS.findIndex((s) => s.key === key) + 1
const stepLabel = (key: StepKey): string => STEPS[stepNumber(key) - 1].label

/** Documento del expediente que la aplicabilidad (DP-11) manda redactar. */
export type RequiredDocumentFact = { key: string; label: string; approved: boolean }
/** Documentación que se muestra en Documentar sin bloquear. */
export type OptionalDocumentFact = { key: string; label: string; done: boolean; templateKey: string }

export type SystemStageFacts = {
  systemId: string
  /** `ai_systems.status`; solo importa «retirado». */
  status?: string | null
  /** `aiact_result.scope`; null si aún no hay resultado del motor. */
  scope: 'in_scope' | 'out_of_scope' | 'not_ai_system' | 'pending' | null
  /** Nivel del motor o, sin resultado, `aiact_risk_level`. */
  level: string | null
  /** Reclasificación sin resolver o marcada para revisar (`aiact_review_pending`). */
  reviewPending: boolean
  /** Obligaciones sugeridas sin aceptar ni excluir. */
  suggestedObligations: number
  /** Obligaciones aceptadas sin resolver (ni resueltas ni excluidas). */
  openObligations: number
  evaluationApproved: boolean
  planApproved: boolean
  /** Evaluación de referencia (B07), aunque no esté aprobada. */
  evaluation?: { id: string; state: string } | null
  /** Estado del plan de esa evaluación; null si no tiene. */
  planStatus?: string | null
  aisiaApproved: boolean
  /** Documentos que hay que redactar según DP-11, sin la AISIA. */
  requiredDocuments: readonly RequiredDocumentFact[]
  optionalDocuments?: readonly OptionalDocumentFact[]
  /** Responsable de supervisión humana designado (solo se exige en alto riesgo). */
  oversightDesignated: boolean
  /** Mitigaciones del plan sin cerrar (pendientes, en curso o con evidencia pendiente). */
  openActions: number
  /** Modos con severidad actual 9 o más sin acción en el plan (también los diferidos). */
  untreatedSevereModes: number
  expiredEvidences: number
  /** Hay evidencias que vigilar; sin ellas, «Sin evidencias caducadas» aún no toca. */
  hasEvidences?: boolean
  /** Revisión de la evaluación o de acciones aceptadas o diferidas con fecha pasada. */
  overdueReviews: number
  /** Plazo del plan vencido sin cerrarlo. */
  planDeadlineOverdue: boolean
  /** Disparadores de reevaluación abiertos que siguen pidiendo algo (B21a). */
  pendingReevaluations?: number
  /**
   * Verificaciones vencidas de los datos de entrada o del funcionamiento (B28).
   * Solo cuenta en alto riesgo con la organización como responsable del despliegue.
   */
  overdueOperationChecks?: number
  /** Las dos verificaciones están hechas y en plazo (B28). */
  operationChecksComplete?: boolean
}

export type StageItem = {
  key: string
  step: StepKey
  /** El criterio: «AISIA aprobada». */
  label: string
  /** Lo que hay que hacer para cumplirlo: «Completar y aprobar la AISIA». */
  action: string
  done: boolean
  /**
   * Aún no toca: no hay nada que comprobar porque falta un paso anterior. Nunca
   * va con `done`: que no haya pendientes no es lo mismo que estar hecho.
   */
  notYet: boolean
  /** Se muestra, pero no bloquea el paso. */
  optional: boolean
  href: string
}

export type SystemStep = {
  key: StepKey
  number: number
  label: string
  help: string
  done: boolean
  current: boolean
  items: StageItem[]
}

export type SystemStage = {
  systemId: string
  kind: 'recorrido' | 'prohibida' | 'retirado'
  /** Paso actual; null si no queda ninguno (termina en Clasificar) o no hay recorrido. */
  current: StepKey | null
  /** «Paso 4 de 7 · Evaluar riesgos», «Vigente», «No vigente»… */
  label: string
  steps: SystemStep[]
  /** Sin evidencias caducadas, revisiones vencidas ni plazos del plan vencidos. */
  vigente: boolean
  /** Lo vencido, en cualquier paso. */
  alerts: StageItem[]
  /** Fuera del ámbito o no es un sistema de IA: no se le exige más. */
  terminal: boolean
  /** Por qué está en un paso anterior a otros que ya tenía hechos. */
  returned: string | null
  /** Lo primero que falta: del paso actual o, al final, para estar vigente. */
  next: StageItem | null
}

const ALTO = 'high'
const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`

type ItemInput = Pick<StageItem, 'key' | 'label' | 'action' | 'done' | 'href'> & { notYet?: boolean; optional?: boolean }

const itemsOf = (step: StepKey, items: ItemInput[]): StageItem[] =>
  items.map(({ notYet = false, optional = false, ...i }) => ({ ...i, step, notYet, optional, done: i.done && !notYet }))

/** Qué falta para aprobar la evaluación, según dónde esté su ciclo (B07). */
function evaluationPending(f: SystemStageFacts, base: string): { action: string; href: string } {
  const estado = f.evaluation?.state ?? null
  if (estado === 'in_review') {
    const href = `${base}/fmea/${f.evaluation!.id}/plan`
    return f.planStatus === 'in_review'
      ? { action: 'Pendiente de aprobación: la evaluación se aprueba con su plan de tratamiento', href }
      : { action: 'Preparar el plan de tratamiento y enviarlo: la evaluación se aprueba con él', href }
  }
  return { action: estado === 'draft' ? 'Terminar la evaluación de riesgos y enviarla' : 'Empezar la evaluación de riesgos', href: `${base}/fmea` }
}

function expiryItems(f: SystemStageFacts, base: string): StageItem[] {
  const items: ItemInput[] = [
    {
      key: 'evidencias', label: 'Sin evidencias caducadas', action: `Renovar ${plural(f.expiredEvidences, 'evidencia caducada', 'evidencias caducadas')}`,
      done: f.expiredEvidences === 0, href: `${base}?tab=evidencias`, notYet: f.expiredEvidences === 0 && f.hasEvidences === false,
    },
    {
      key: 'revisiones', label: 'Sin revisiones vencidas', action: `Hacer ${plural(f.overdueReviews, 'revisión vencida', 'revisiones vencidas')}`,
      done: f.overdueReviews === 0, href: `${base}/fmea`, notYet: f.overdueReviews === 0 && !f.evaluationApproved,
    },
    {
      key: 'plazo_plan', label: 'Plazo del plan de tratamiento al día', action: 'Atender el plan de tratamiento: su plazo ha vencido',
      done: !f.planDeadlineOverdue, href: `${base}/fmea`, notYet: !f.planDeadlineOverdue && !f.planApproved,
    },
    // B21a: un disparador abierto (incidente grave, cambio de supuestos…) quita la vigencia.
    {
      key: 'reevaluacion', label: 'Sin reevaluaciones pendientes', action: 'Atender la reevaluación pendiente',
      done: (f.pendingReevaluations ?? 0) === 0, href: `${base}#reevaluacion`, notYet: (f.pendingReevaluations ?? 0) === 0 && !f.evaluationApproved,
    },
  ]
  // B28: solo donde aplica el Art. 26 (el dato viene definido).
  if (f.overdueOperationChecks !== undefined) {
    items.push({
      key: 'operacion', label: 'Datos de entrada y funcionamiento verificados en plazo', action: 'Hacer las verificaciones de uso atrasadas',
      done: f.overdueOperationChecks === 0, href: `${base}/operacion`, notYet: f.overdueOperationChecks === 0 && f.operationChecksComplete === false,
    })
  }
  return itemsOf('vigente', items)
}

export function systemStage(f: SystemStageFacts): SystemStage {
  const base = `/inventario/${f.systemId}`
  const sinRecorrido = { systemId: f.systemId, current: null, steps: [], vigente: false, alerts: [], terminal: true, returned: null }

  if (f.status === 'retirado') return { ...sinRecorrido, kind: 'retirado', label: 'Retirado', next: null }

  if (f.level === 'prohibited') {
    const texto = 'Práctica prohibida (AI Act, Art. 5): retirar o rediseñar el sistema'
    const [retirada] = itemsOf('clasificar', [{ key: 'retirada', label: texto, action: texto, done: false, href: `${base}?tab=obligaciones` }])
    return { ...sinRecorrido, kind: 'prohibida', label: 'Retirar o rediseñar', next: retirada }
  }

  const terminal = f.scope === 'out_of_scope' || f.scope === 'not_ai_system'
  const clasificado = terminal || (f.level !== null && f.level !== 'pending')
  const evaluacion = evaluationPending(f, base)
  const planHref = f.evaluation ? `${base}/fmea/${f.evaluation.id}/plan` : `${base}/fmea`
  // Lo que depende de un plan aprobado no se da por hecho antes de tenerlo.
  const sinPlanAprobado = !f.evaluationApproved || !f.planApproved

  const porPaso: Record<StepKey, StageItem[]> = {
    registrar: itemsOf('registrar', [
      { key: 'alta', label: 'Sistema en el inventario', action: 'Completar los datos del sistema', done: true, href: `${base}?tab=ficha` },
    ]),
    clasificar: itemsOf('clasificar', [{
      // Clave propia: resuelve una reclasificación quien puede conciliarla (C-31), no quien clasifica.
      key: f.reviewPending ? 'reclasificacion' : 'clasificacion', label: 'Clasificación AI Act confirmada',
      action: f.reviewPending ? 'Revisar la reclasificación pendiente' : 'Confirmar la clasificación AI Act',
      done: clasificado && !f.reviewPending, href: `${base}?tab=obligaciones`,
    }]),
    obligaciones: itemsOf('obligaciones', [{
      key: 'obligaciones_aceptadas', label: 'Obligaciones aceptadas o excluidas con justificación',
      action: `Aceptar o excluir ${plural(f.suggestedObligations, 'obligación', 'obligaciones')}`,
      done: f.suggestedObligations === 0, href: `${base}?tab=obligaciones`, notYet: !clasificado && f.suggestedObligations === 0,
    }]),
    evaluar: itemsOf('evaluar', [
      { key: 'evaluacion', label: 'Evaluación de riesgos aprobada', ...evaluacion, done: f.evaluationApproved },
    ]),
    tratar: itemsOf('tratar', [
      {
        key: 'plan', label: 'Plan de tratamiento aprobado', action: 'Completar el plan de tratamiento y aprobarlo',
        done: f.planApproved, href: planHref, notYet: !f.evaluation && !f.planApproved,
      },
      {
        key: 'acciones', label: 'Mitigaciones del plan cerradas con evidencia',
        action: `Cerrar ${plural(f.openActions, 'mitigación', 'mitigaciones')} con su evidencia`,
        done: f.openActions === 0, href: planHref, notYet: sinPlanAprobado,
      },
      {
        key: 'modos_criticos', label: 'Ningún modo de severidad 9 o más sin acción',
        action: `Decidir una acción para ${plural(f.untreatedSevereModes, 'modo', 'modos')} de severidad 9 o más`,
        done: f.untreatedSevereModes === 0, href: planHref, notYet: sinPlanAprobado,
      },
    ]),
    documentar: itemsOf('documentar', [
      { key: 'aisia', label: 'AISIA aprobada', action: 'Completar y aprobar la AISIA', done: f.aisiaApproved, href: `${base}/expediente/aisia` },
      ...f.requiredDocuments.map((d) => ({
        key: `doc_${d.key}`, label: `Documento aprobado: ${d.label}`, action: `Completar y aprobar el documento: ${d.label}`,
        done: d.approved, href: `${base}/expediente/${d.key}`,
      })),
      ...(f.level === ALTO ? [{
        key: 'supervision', label: 'Responsable de supervisión humana designado', action: 'Designar al responsable de supervisión humana',
        done: f.oversightDesignated, href: `${base}#responsables`,
      }] : []),
      {
        key: 'obligaciones_resueltas', label: 'Obligaciones resueltas', action: `Resolver ${plural(f.openObligations, 'obligación', 'obligaciones')}`,
        done: f.openObligations === 0, href: `${base}?tab=obligaciones`,
        notYet: f.openObligations === 0 && (f.suggestedObligations > 0 || !clasificado),
      },
      ...(f.optionalDocuments ?? []).map((d) => ({
        key: `opc_${d.key}`, label: d.label, action: `Completar: ${d.label}`, done: d.done, optional: true,
        href: `${base}/expediente/${d.templateKey}`,
      })),
    ]),
    vigente: expiryItems(f, base),
  }

  const alerts = porPaso.vigente.filter((i) => !i.done && !i.notYet)
  const vigente = alerts.length === 0
  const falta = (key: StepKey) => porPaso[key].find((i) => !i.done && !i.optional) ?? null

  const recorrido = STEPS.filter((s) => !terminal || s.key === 'registrar' || s.key === 'clasificar')
  // «Vigente» es el último: se está en él cuando todo lo anterior está hecho.
  const pendiente = recorrido.find((s) => s.key !== 'vigente' && falta(s.key) !== null)?.key ?? null
  const current: StepKey | null = pendiente ?? (terminal ? null : 'vigente')

  const steps: SystemStep[] = recorrido.map((s) => ({
    ...s,
    number: stepNumber(s.key),
    done: s.key === 'vigente' ? current === 'vigente' && vigente : falta(s.key) === null,
    current: s.key === current,
    items: porPaso[s.key],
  }))

  // Vuelve atrás: el riesgo ya estaba evaluado y ha aparecido algo anterior.
  const returned = !f.evaluationApproved || terminal ? null
    : current === 'clasificar' ? 'El sistema ha vuelto a este paso porque hay que revisar su clasificación. Lo ya hecho se conserva.'
      : current === 'obligaciones' ? 'El sistema ha vuelto a este paso porque tiene obligaciones nuevas por aceptar o excluir. Lo ya hecho se conserva.'
        : null

  const label = current === null ? 'Fuera del ámbito del AI Act'
    : current === 'vigente' ? (vigente ? 'Vigente' : 'No vigente')
      : `Paso ${stepNumber(current)} de ${STEPS.length} · ${stepLabel(current)}`

  return {
    systemId: f.systemId,
    kind: 'recorrido',
    current,
    label: terminal && current === null && f.scope === 'not_ai_system' ? 'No es un sistema de IA' : label,
    steps,
    vigente,
    alerts,
    terminal,
    returned,
    // Lo que aún no toca no es el siguiente paso salvo que no haya otra cosa.
    next: (pendiente ? porPaso[pendiente].find((i) => !i.done && !i.optional && !i.notYet) ?? falta(pendiente) : alerts[0]) ?? null,
  }
}

/** Orden para elegir el sistema más rezagado: práctica prohibida primero, después el paso más bajo. */
export function stageRank(s: SystemStage): number {
  if (s.kind === 'prohibida') return 0
  return s.current ? stepNumber(s.current) : STEPS.length
}

const PRIORIDAD_NIVEL: Record<string, number> = { high: 0, limited: 1, minimal: 2 }

type Rankable = { stage: SystemStage; name: string; level: string | null }

/** El más rezagado primero: práctica prohibida, paso más bajo, mayor riesgo y nombre. */
export function compareBacklog(a: Rankable, b: Rankable): number {
  return stageRank(a.stage) - stageRank(b.stage)
    || (PRIORIDAD_NIVEL[a.level ?? ''] ?? 3) - (PRIORIDAD_NIVEL[b.level ?? ''] ?? 3)
    || a.name.localeCompare(b.name, 'es')
}

/**
 * Siguiente paso de la organización: el primero que falta en el sistema más
 * rezagado (práctica prohibida antes que nada; a igual paso, el de mayor
 * riesgo). Null si no hay nada pendiente.
 */
export function organizationNextStep<T extends Rankable>(systems: readonly T[]): (T & { item: StageItem }) | null {
  const pendientes = systems.filter((s) => s.stage.next !== null).sort(compareBacklog)
  const primero = pendientes[0]
  return primero ? { ...primero, item: primero.stage.next! } : null
}

export type StageProgress = {
  label: string
  /** Paso actual, para filtrar; null si no tiene recorrido pendiente. */
  current: StepKey | null
  /** Un tramo por paso; vacío si no hay recorrido. */
  segments: Array<'hecho' | 'actual' | 'vencido' | 'pendiente'>
  next: { action: string; href: string } | null
  /** Lo vencido que no es ya el siguiente paso. */
  alert: string | null
  /** Si no falta nada, por qué. */
  idle: string | null
}

/** Texto de lo vencido, sin repetir lo que ya se muestra como tarea. */
export function alertText(stage: SystemStage, shownKey: string | null): string | null {
  const otros = stage.alerts.filter((i) => i.key !== shownKey)
  if (otros.length === 0) return null
  return otros.length === 1 ? otros[0].action : `${otros[0].action} y ${plural(otros.length - 1, 'aviso más', 'avisos más')}`
}

/** Resumen del recorrido para una fila de tabla (Inicio y lista de sistemas). */
export function stageProgress(stage: SystemStage): StageProgress {
  return {
    label: stage.label,
    current: stage.current,
    segments: stage.steps.map((s) => (s.done ? 'hecho'
      : s.current ? (s.key === 'vigente' ? 'vencido' : 'actual')
        : 'pendiente')),
    next: stage.next ? { action: stage.next.action, href: stage.next.href } : null,
    alert: alertText(stage, stage.next?.key ?? null),
    idle: stage.next ? null
      : stage.kind === 'retirado' ? 'Ya no se usa'
        : stage.terminal ? 'No se le exige nada más' : 'Está al día',
  }
}

export type NextStepCard = { title: string; description: string; href: string; cta: string }

/**
 * Tarjeta «Siguiente paso» de Evaluaciones (F-12): lo primero
 * que falta en el sistema más rezagado. No cuentan los sistemas retirados.
 */
export function nextStepCard(
  systems: ReadonlyArray<{ id: string; name: string; status: string; level: string | null; stage: SystemStage }>,
): NextStepCard {
  const activos = systems.filter((s) => s.status !== 'retirado')
  if (activos.length === 0) {
    return {
      title: 'Registrar primer sistema',
      description: 'Da de alta el primer sistema para empezar a generar métricas y gobierno operativo.',
      href: '/inventario/nuevo',
      cta: 'Crear primer sistema',
    }
  }
  const siguiente = organizationNextStep(activos)
  if (!siguiente) {
    return {
      title: 'Todos los sistemas están al día',
      description: 'Ningún sistema tiene pasos pendientes. Revisa el inventario para profundizar por sistema.',
      href: '/inventario',
      cta: 'Ver inventario',
    }
  }
  return {
    title: siguiente.item.action,
    description: siguiente.stage.kind === 'prohibida'
      ? `${siguiente.name} está clasificado como práctica prohibida: no se evalúa.`
      : `${siguiente.name} · ${siguiente.stage.label}. Es el sistema más rezagado.`,
    href: siguiente.item.href,
    cta: 'Abrir',
  }
}
