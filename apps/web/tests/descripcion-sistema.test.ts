// Descripción del sistema de gestión (C-09): lo que pone la aplicación, los avisos de cambio y el Art. 17.
import { test } from 'node:test'
import assert from 'node:assert/strict'

import {
  isQualityRef, qualityComplete, QUALITY_REFS, showsQualityBlock, systemChangeText, systemDocumentData, type SystemDocInput,
} from '../lib/documents/org-system'
import { sgaiDataProposal, type SgaiFacts } from '../lib/iso/management-system'
import { obligationProposal, type ProposalFacts } from '../lib/obligations/proposals'

const paso = { position: 1, approver_type: 'role', approver_ref: 'sgai_manager', quorum: null, fallback_role: null, kind: 'approval', condition: {} }
const base: SystemDocInput = {
  committees: [{
    id: 'c1', name: 'Comité de IA', type: 'ai_committee', cadenceMonths: 3, quorum: null,
    members: [{ name: 'Berta', committee_role: 'member' }, { name: 'Ana', committee_role: 'president' }, { name: 'Carlos', committee_role: 'advisor' }],
  }],
  sgaiManagers: ['Diana'],
  functions: new Map([['ciso', 'Elena']]),
  policies: [{ id: 'p1', name: 'Política de IA', object_type: 'document', conditions: { template_key: ['ai_policy'] }, steps: [
    { ...paso, position: 2, approver_ref: 'executive' },
    { ...paso, approver_type: 'committee_type', approver_ref: 'ai_committee', kind: 'consultation' },
  ] }],
  people: new Map(),
  documents: [{ template_key: 'ai_policy', version: 2, approved_at: '2026-06-01T10:00:00Z' }, { template_key: 'aims_description', version: 1, approved_at: '2026-06-01T10:00:00Z' }],
  highRiskProvider: false,
  now: '2026-06-02T10:00:00Z',
}
const datos = (x: Partial<SystemDocInput> = {}) => systemDocumentData({ ...base, ...x })
const lleno = Object.fromEntries(QUALITY_REFS.map((r) => [r, { text: 'x' }]))

test('comités, funciones, aprobaciones y documentos se escriben con los datos de la aplicación', () => {
  const { sections } = datos()
  assert.equal(sections['DES.2.1'], '- Comité de IA: miembros con voto, Ana (presidencia), Berta; con voz y sin voto, Carlos; quórum de 2; reunión cada 3 meses.')
  assert.match(sections['DES.2.2']!, /^- Responsable del SGAI: Diana\.\n- Seguridad de la información \(CISO\): Elena\.\n- Legal: sin designar\./)
  assert.equal(sections['DES.2.3'], '- Política de IA: Documento regulatorio (Política de IA); consulta a Comité de IA; aprueba Directivo.')
  // Los procedimientos propios se citan por su nombre (C-25).
  assert.match(datos({ documents: [
    { template_key: 'procedure', name: 'Copias', version: 1, approved_at: '2026-06-01T10:00:00Z' },
    { template_key: 'responsible_use', version: 1, approved_at: '2026-06-01T10:00:00Z' },
  ] }).sections['DES.3.1']!, /^- Copias: versión 1.*\n- Uso responsable de la IA: versión 1/)
  // La propia descripción no se cita a sí misma.
  assert.equal(sections['DES.3.1'], '- Política de IA: versión 2, del 1/6/2026.')
})

test('un paso por comité dice quién decide si no está constituido', () => {
  const con = (s: object) => datos({ policies: [{ ...base.policies[0], conditions: {}, steps: [{ ...paso, ...s }] }] }).sections['DES.2.3']!
  assert.match(con({ approver_type: 'committee_type', approver_ref: 'director_review', fallback_role: 'executive' }), /aprueba Revisión por la Dirección \(si no lo hay, Directivo\)/)
  assert.match(con({ approver_type: 'committee', approver_ref: 'c1' }), /aprueba Comité de IA\./)
  assert.match(con({ approver_type: 'function', approver_ref: 'ciso', kind: 'consultation', condition: { has_security_controls: ['true'] } }), /consulta a Seguridad de la información \(CISO\), solo si el plan tiene controles de seguridad\./)
})

test('sin datos, los apartados quedan sin cubrir', () => {
  const d = datos({ committees: [], sgaiManagers: [], functions: new Map(), policies: [], documents: [] })
  assert.deepEqual(Object.values(d.sections), [null, null, null, null])
})

test('avisa de lo que cambia en comités, funciones y aprobaciones, no de los documentos ni del orden', () => {
  const antes = datos()
  assert.equal(systemChangeText(antes, datos({ documents: [], now: '2026-07-01T10:00:00Z' })), null)
  assert.equal(systemChangeText(antes, datos({ committees: [{ ...base.committees[0], members: [...base.committees[0].members].reverse() }] })), null)
  assert.equal(
    systemChangeText(antes, datos({ committees: [{ ...base.committees[0], id: 'c2', name: 'Comité técnico' }], functions: new Map([['ciso', 'Félix']]), policies: [] })),
    'Comités: se añade Comité técnico; se quita Comité de IA. Responsable y funciones: cambia Seguridad de la información (CISO). Aprobaciones: se quita Política de IA.',
  )
})

test('el bloque del Art. 17 sale si hay algún sistema que lo pida o si ya tiene texto', () => {
  assert.equal(showsQualityBlock(datos(), {}), false)
  assert.equal(showsQualityBlock(datos({ highRiskProvider: true }), {}), true)
  assert.equal(showsQualityBlock(datos(), { 'DES.4.c': { text: 'x' } }), true)
  assert.equal(QUALITY_REFS.length, 13)
  assert.ok(isQualityRef('DES.4') && isQualityRef('DES.4.m') && !isQualityRef('DES.3.1'))
  assert.equal(qualityComplete(lleno), true)
  assert.equal(qualityComplete({ ...lleno, 'DES.4.m': { text: '  ' } }), false)
})

test('§4.4 se propone con la descripción en plazo, y dice lo que ha cambiado después', () => {
  const doc = { version: 1, approvedAt: '2026-06-01T10:00:00Z', reviewDue: '2027-06-01', changes: null as string | null }
  const propone = (systemDocument: typeof doc | null, ahora = '2026-10-28T10:00:00Z') =>
    sgaiDataProposal('ISO42001-4.4', { systemDocument } as SgaiFacts, ahora)?.reason ?? null
  assert.equal(propone(null), null)
  assert.equal(propone(doc), 'Descripción del sistema de gestión, versión 1, aprobada el 1/6/2026.')
  assert.match(propone({ ...doc, changes: 'Comités: cambia A.' })!, /Ha habido cambios después: Comités: cambia A\.$/)
  assert.equal(propone(doc, '2027-06-02T10:00:00Z'), null)
})

test('el Art. 17 solo se propone con todos sus aspectos en la descripción vigente', () => {
  const nada: ProposalFacts = { approvedEvaluation: null, approvedDocuments: {}, euRegistrySection: null }
  assert.equal(obligationProposal('AI-ACT-ART17', 'pending', nada), null)
  assert.match(obligationProposal('AI-ACT-ART17', 'pending', { ...nada, qualitySystem: { version: 1, approvedAt: '2026-06-01T10:00:00Z' } })!.reason, /versión 1, aprobada el 1\/6\/2026/)
})
