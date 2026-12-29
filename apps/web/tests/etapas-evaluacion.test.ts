// Recorrido de un sistema en siete pasos (lib/evaluation-status/stages.ts; rediseño, fase 3).
import { test } from 'node:test'
import assert from 'node:assert/strict'

import { nextStepCard, organizationNextStep, systemStage, type StepKey, type SystemStageFacts } from '../lib/evaluation-status/stages'

const completo: SystemStageFacts = {
  systemId: 's1',
  status: 'produccion',
  scope: 'in_scope',
  level: 'limited',
  reviewPending: false,
  suggestedObligations: 0,
  openObligations: 0,
  evaluationApproved: true,
  planApproved: true,
  evaluation: { id: 'e1', state: 'approved' },
  planStatus: 'closed',
  aisiaApproved: true,
  requiredDocuments: [],
  oversightDesignated: false,
  openActions: 0,
  untreatedSevereModes: 0,
  expiredEvidences: 0,
  overdueReviews: 0,
  planDeadlineOverdue: false,
}
const con = (cambios: Partial<SystemStageFacts>): SystemStageFacts => ({ ...completo, ...cambios })
const sinEvaluar: Partial<SystemStageFacts> = { evaluationApproved: false, planApproved: false, evaluation: null, planStatus: null }
const paso = (s: ReturnType<typeof systemStage>, key: StepKey) => s.steps.find((x) => x.key === key)!

test('siete pasos, en orden y numerados; el actual es el primero sin completar', () => {
  const s = systemStage(con({ ...sinEvaluar, aisiaApproved: false }))
  assert.deepEqual(s.steps.map((x) => x.key), ['registrar', 'clasificar', 'obligaciones', 'evaluar', 'tratar', 'documentar', 'vigente'])
  assert.deepEqual(s.steps.map((x) => x.number), [1, 2, 3, 4, 5, 6, 7])
  assert.equal(s.current, 'evaluar')
  assert.equal(s.label, 'Paso 4 de 7 · Evaluar riesgos')
  assert.deepEqual(s.steps.filter((x) => x.current).map((x) => x.key), ['evaluar'])
})

test('Clasificar: sin nivel confirmado o con una reclasificación por revisar', () => {
  assert.equal(systemStage(con({ ...sinEvaluar, level: 'pending', scope: 'pending' })).current, 'clasificar')
  const s = systemStage(con({ ...sinEvaluar, reviewPending: true }))
  assert.equal(s.current, 'clasificar')
  assert.equal(s.next?.action, 'Revisar la reclasificación pendiente')
  assert.equal(s.returned, null)
})

test('Obligaciones: ninguna por aceptar o excluir', () => {
  const s = systemStage(con({ ...sinEvaluar, suggestedObligations: 13 }))
  assert.equal(s.current, 'obligaciones')
  assert.equal(s.next?.action, 'Aceptar o excluir 13 obligaciones')
  assert.equal(systemStage(con({ suggestedObligations: 1 })).next?.action, 'Aceptar o excluir 1 obligación')
})

test('vuelve atrás si aparece algo nuevo, y dice por qué', () => {
  assert.match(systemStage(con({ reviewPending: true })).returned!, /revisar su clasificación/)
  const s = systemStage(con({ suggestedObligations: 2 }))
  assert.match(s.returned!, /obligaciones nuevas/)
  assert.equal(paso(s, 'evaluar').done, true)
  assert.equal(systemStage(completo).returned, null)
})

test('Evaluar riesgos: lo que falta depende del punto del ciclo de la evaluación y su plan', () => {
  const inicio = systemStage(con(sinEvaluar))
  assert.equal(inicio.next?.action, 'Empezar la evaluación de riesgos')
  assert.equal(inicio.next?.href, '/inventario/s1/fmea')
  const borrador = systemStage(con({ ...sinEvaluar, evaluation: { id: 'e1', state: 'draft' } }))
  assert.match(borrador.next!.action, /Terminar la evaluación/)
  // Se aprueban a la vez (B07): con la evaluación enviada, lo que falta está en el plan.
  const enviada = systemStage(con({ ...sinEvaluar, evaluation: { id: 'e1', state: 'in_review' }, planStatus: 'draft' }))
  assert.equal(enviada.current, 'evaluar')
  assert.match(enviada.next!.action, /Preparar el plan/)
  assert.equal(enviada.next?.href, '/inventario/s1/fmea/e1/plan')
  const enAprobacion = systemStage(con({ ...sinEvaluar, evaluation: { id: 'e1', state: 'in_review' }, planStatus: 'in_review' }))
  assert.match(enAprobacion.next!.action, /Pendiente de aprobación/)
})

test('Tratar: plan aprobado, mitigaciones cerradas y modos graves con acción', () => {
  const s = systemStage(con({ openActions: 3 }))
  assert.equal(s.current, 'tratar')
  assert.equal(s.next?.key, 'acciones')
  assert.equal(s.next?.href, '/inventario/s1/fmea/e1/plan')
  assert.equal(systemStage(con({ untreatedSevereModes: 1 })).current, 'tratar')
  assert.equal(systemStage(con({ planApproved: false })).current, 'tratar')
})

test('Documentar: AISIA, documentos exigibles, supervisión en alto riesgo y obligaciones resueltas', () => {
  assert.equal(systemStage(con({ aisiaApproved: false })).current, 'documentar')
  const docs = systemStage(con({ requiredDocuments: [{ key: 'fria', label: 'FRIA', approved: false }] }))
  assert.equal(docs.current, 'documentar')
  assert.equal(docs.next?.href, '/inventario/s1/expediente/fria')
  const alto = systemStage(con({ level: 'high' }))
  assert.equal(alto.current, 'documentar')
  assert.equal(alto.next?.key, 'supervision')
  assert.equal(systemStage(con({ level: 'high', oversightDesignated: true })).current, 'vigente')
  assert.equal(paso(systemStage(completo), 'documentar').items.some((i) => i.key === 'supervision'), false)
  assert.equal(systemStage(con({ openObligations: 1 })).next?.action, 'Resolver 1 obligación')
})

test('los documentos se adelantan sin mover el paso actual', () => {
  const s = systemStage(con({ openActions: 1 }))
  assert.equal(s.current, 'tratar')
  assert.equal(paso(s, 'documentar').done, true)
})

test('DPIA, ficha del modelo y documentación del proveedor se ven y no bloquean', () => {
  const s = systemStage(con({ optionalDocuments: [{ key: 'dpia', label: 'DPIA', done: false, templateKey: 'dpia' }] }))
  assert.equal(s.current, 'vigente')
  assert.equal(s.next, null)
  const item = paso(s, 'documentar').items.find((i) => i.key === 'opc_dpia')!
  assert.equal(item.optional, true)
  assert.equal(item.done, false)
  // Tampoco es el siguiente paso cuando falta otra cosa.
  const t = systemStage(con({ openObligations: 2, optionalDocuments: [{ key: 'dpia', label: 'DPIA', done: false, templateKey: 'dpia' }] }))
  assert.equal(t.next?.key, 'obligaciones_resueltas')
})

test('Vigente y No vigente: lo vencido no hace retroceder y se avisa en cualquier paso', () => {
  const alDia = systemStage(completo)
  assert.equal(alDia.current, 'vigente')
  assert.equal(alDia.label, 'Vigente')
  assert.equal(alDia.next, null)
  assert.equal(paso(alDia, 'vigente').done, true)

  const caducado = systemStage(con({ expiredEvidences: 1 }))
  assert.equal(caducado.current, 'vigente')
  assert.equal(caducado.label, 'No vigente')
  assert.equal(caducado.next?.key, 'evidencias')
  assert.equal(paso(caducado, 'vigente').done, false)

  const antes = systemStage(con({ planDeadlineOverdue: true, openActions: 1 }))
  assert.equal(antes.current, 'tratar')
  assert.equal(antes.next?.key, 'acciones')
  assert.deepEqual(antes.alerts.map((i) => i.key), ['plazo_plan'])

  assert.equal(systemStage(con({ pendingReevaluations: 1 })).next?.href, '/inventario/s1#reevaluacion')
  assert.equal(systemStage(con({ level: 'high', oversightDesignated: true, overdueOperationChecks: 1 })).next?.key, 'operacion')
})

test('práctica prohibida: sin pasos, retirar o rediseñar', () => {
  const s = systemStage(con({ level: 'prohibited' }))
  assert.equal(s.kind, 'prohibida')
  assert.equal(s.label, 'Retirar o rediseñar')
  assert.equal(s.steps.length, 0)
})

test('retirado: sin pasos ni siguiente, también si es práctica prohibida', () => {
  for (const level of ['high', 'prohibited']) {
    const s = systemStage(con({ level, status: 'retirado', aisiaApproved: false }))
    assert.equal(s.kind, 'retirado')
    assert.equal(s.next, null)
  }
})

test('fuera del ámbito o no es un sistema de IA: termina en Clasificar', () => {
  for (const scope of ['out_of_scope', 'not_ai_system'] as const) {
    const s = systemStage(con({ ...sinEvaluar, scope, level: null, aisiaApproved: false }))
    assert.deepEqual(s.steps.map((x) => x.key), ['registrar', 'clasificar'])
    assert.equal(s.current, null)
    assert.equal(s.terminal, true)
    assert.equal(s.next, null)
  }
  assert.equal(systemStage(con({ scope: 'out_of_scope', level: null, reviewPending: true })).current, 'clasificar')
})

test('siguiente paso de la organización: prohibida primero, después el paso más bajo y el mayor riesgo', () => {
  const sistemas = [
    { name: 'B', level: 'minimal', stage: systemStage(con({ systemId: 'b', level: 'minimal', aisiaApproved: false })) },
    { name: 'A', level: 'high', stage: systemStage(con({ systemId: 'a', level: 'high', aisiaApproved: false })) },
    { name: 'C', level: 'limited', stage: systemStage(con({ systemId: 'c' })) },
  ]
  assert.equal(organizationNextStep(sistemas)?.name, 'A')
  const masAtras = { name: 'D', level: 'minimal', stage: systemStage(con({ ...sinEvaluar, systemId: 'd', level: 'minimal' })) }
  assert.equal(organizationNextStep([...sistemas, masAtras])?.name, 'D')
  const conProhibida = [...sistemas, { name: 'Z', level: 'prohibited', stage: systemStage(con({ systemId: 'z', level: 'prohibited' })) }]
  assert.equal(organizationNextStep(conProhibida)?.item.key, 'retirada')
  assert.equal(organizationNextStep([sistemas[2]]), null)
})

test('tarjeta de siguiente paso: alta del primer sistema, sistemas retirados fuera y todo al día', () => {
  assert.equal(nextStepCard([]).href, '/inventario/nuevo')
  const retirado = { id: 'r', name: 'R', status: 'retirado', level: 'high', stage: systemStage(con({ systemId: 'r', status: 'retirado' })) }
  assert.equal(nextStepCard([retirado]).href, '/inventario/nuevo')
  const alDia = { id: 'c', name: 'C', status: 'produccion', level: 'limited', stage: systemStage(con({ systemId: 'c' })) }
  assert.equal(nextStepCard([alDia]).title, 'Todos los sistemas están al día')
  const pendiente = { id: 'p', name: 'P', status: 'desarrollo', level: 'limited', stage: systemStage(con({ systemId: 'p', aisiaApproved: false })) }
  const card = nextStepCard([alDia, pendiente])
  assert.equal(card.title, 'Completar y aprobar la AISIA')
  assert.equal(card.href, '/inventario/p/expediente/aisia')
  assert.match(card.description, /P · Paso 6 de 7 · Documentar/)
})

test('lo que aún no toca no aparece como hecho ni como aviso', () => {
  const s = systemStage(con({ ...sinEvaluar, suggestedObligations: 13, aisiaApproved: false, hasEvidences: false }))
  assert.equal(s.current, 'obligaciones')
  assert.deepEqual(s.alerts, [])
  for (const i of [...paso(s, 'tratar').items, ...paso(s, 'vigente').items]) {
    assert.equal(i.done, false, i.key)
    assert.equal(i.notYet, true, i.key)
  }
})
