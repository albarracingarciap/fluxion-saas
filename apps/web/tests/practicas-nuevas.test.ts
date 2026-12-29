// Volver a preguntar por las prácticas prohibidas incorporadas al catálogo
// después de responder (C-32). Se simula una práctica nueva añadiéndola al
// catálogo en memoria: hoy no hay ninguna.
import { afterEach, test } from 'node:test'
import assert from 'node:assert/strict'

import {
  addedPractices, awaitsPracticeConfirmation, PROHIBITED_PRACTICES, sameAiActInputs, unconfirmedPractices,
} from '../lib/ai-act'
import {
  C1_CONFIRMADAS, missingRequired, NONE, practicasSinConfirmar, SECTIONS, setAnswer, type Answers,
} from '../lib/preliminary-questionnaire/schema'
import { answersToInputs, classifyQuestionnaire } from '../lib/preliminary-questionnaire/to-aiact'
import { inputsToAnswers, questionnaireToWizard } from '../lib/preliminary-questionnaire/to-wizard'

const catalogo = PROHIBITED_PRACTICES as unknown as Record<string, { letter: string; rule: string; label: string }>
const incorporar = (...claves: string[]) => {
  for (const k of claves) catalogo[k] = { letter: 'x', rule: 'RN-PX', label: `Práctica ${k}` }
}
afterEach(() => { delete catalogo.nueva_1; delete catalogo.nueva_2 })

const base = (cambios: Answers = {}): Answers => ({
  q4_usa_ia: 'si', propiedad: 'propio_organizacion', pos_roles: ['proveedor'],
  c1: [NONE], c2a: [NONE], c2b_ninguno: 'si', c3: [NONE], gpai_desarrolla: 'no', gpai_usa_terceros: 'no',
  ...cambios,
})
const faltaPractica = (a: Answers) => missingRequired(a).some((m) => m.label.includes('incorporadas'))

test('con el catálogo actual no se vuelve a preguntar nada ni cambian los datos', () => {
  assert.deepEqual(addedPractices(), [])
  const a = setAnswer(base({ c1: undefined }), 'c1', [NONE])
  assert.equal(C1_CONFIRMADAS in a, false)
  assert.deepEqual(answersToInputs(a).prohibited, { practices: [], exceptions: {} })
  assert.equal(classifyQuestionnaire(a).level, 'minimal')
})

test('el cuestionario pregunta por todas las prácticas del catálogo', () => {
  const c1 = SECTIONS.flatMap((s) => s.blocks).flatMap((b) => b.fields).find((f) => f.key === 'c1')
  assert.ok(c1?.type === 'checks')
  assert.deepEqual(c1.options.map((o) => o.value).sort(), Object.keys(PROHIBITED_PRACTICES).sort())
})

test('un «Ninguna» anterior no vale para una práctica nueva: queda pendiente', () => {
  incorporar('nueva_1')
  const r = classifyQuestionnaire(base())
  assert.equal(r.level, 'pending')
  assert.ok(awaitsPracticeConfirmation(r))
  assert.ok(faltaPractica(base()))
})

test('confirmar que no se da devuelve la clasificación y conserva lo respondido', () => {
  incorporar('nueva_1', 'nueva_2')
  const antes = base({ c1: ['emociones'], c1_exc_emociones: 'si', c1_exc_emociones__detalle: 'Motivos médicos' })
  assert.deepEqual(practicasSinConfirmar(antes), ['nueva_1', 'nueva_2'])
  const despues = setAnswer(antes, C1_CONFIRMADAS, addedPractices())
  assert.deepEqual(despues.c1, ['emociones'])
  assert.equal(classifyQuestionnaire(despues).level, 'high')
  assert.equal(faltaPractica(despues), false)
})

test('marcar una práctica nueva no confirma las demás', () => {
  incorporar('nueva_1', 'nueva_2')
  const a = setAnswer(base(), 'c1', ['nueva_1'])
  assert.deepEqual(practicasSinConfirmar(a), ['nueva_2'])
  assert.equal(classifyQuestionnaire(a).level, 'prohibited')
  const sin = setAnswer(a, 'c1', ['subliminal'])
  assert.deepEqual(practicasSinConfirmar(sin), ['nueva_2'])
})

test('cambiar una práctica antigua no confirma las nuevas; responder por primera vez, sí', () => {
  incorporar('nueva_1')
  assert.deepEqual(practicasSinConfirmar(setAnswer(base({ c1: ['emociones'] }), 'c1', ['emociones', 'subliminal'])), ['nueva_1'])
  assert.deepEqual(practicasSinConfirmar(setAnswer(base({ c1: undefined }), 'c1', ['emociones'])), [])
  assert.deepEqual(practicasSinConfirmar(setAnswer(base({ c1: ['emociones'] }), 'c1', [NONE])), [])
})

test('una práctica prohibida ya marcada lo sigue siendo aunque falte confirmar', () => {
  incorporar('nueva_1')
  const r = classifyQuestionnaire(base({ c1: ['subliminal'] }))
  assert.equal(r.level, 'prohibited')
  assert.equal(awaitsPracticeConfirmation(r), false)
})

test('fuera del ámbito o sin responder no se piden las nuevas', () => {
  incorporar('nueva_1')
  assert.equal(classifyQuestionnaire(base({ q10_exclusiones: ['militar'] })).scope, 'out_of_scope')
  assert.equal(faltaPractica(base({ q10_exclusiones: ['militar'] })), false)
  assert.deepEqual(unconfirmedPractices(null), [])
  assert.deepEqual(practicasSinConfirmar(base({ c1: undefined })), [])
})

test('la confirmación viaja del cuestionario al alta y a la ficha', () => {
  incorporar('nueva_1')
  const a = setAnswer(base(), C1_CONFIRMADAS, ['nueva_1'])
  const alta = questionnaireToWizard(a).initial.aiactAnswers as Answers
  assert.deepEqual(practicasSinConfirmar(alta), [])
  const inputs = answersToInputs(a)
  assert.deepEqual(answersToInputs({ ...inputsToAnswers(inputs), q4_usa_ia: 'si' }).prohibited, inputs.prohibited)
})

test('confirmar no cuenta como cambio de supuestos; marcar, sí', () => {
  incorporar('nueva_1')
  const antes = answersToInputs(base())
  assert.ok(sameAiActInputs(antes, answersToInputs(setAnswer(base(), C1_CONFIRMADAS, ['nueva_1']))))
  assert.equal(sameAiActInputs(antes, answersToInputs(setAnswer(base(), 'c1', ['nueva_1']))), false)
})
