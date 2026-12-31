// Contexto y partes interesadas (lib/iso/context.ts, C-06).
import { test } from 'node:test'
import assert from 'node:assert/strict'

import {
  climateError, contextChanges, contextFacts, contextPending, defaultReviewDate, issueError, issueSuggestions, partyError, partySuggestions,
  requirementError, type ContextIssue, type ContextRegistry, type InterestedParty, type PartyRequirement,
} from '../lib/iso/context'
import { managementReviewAgenda, type ManagementReviewData } from '../lib/iso/management-review'
import { sgaiDataProposal, type SgaiFacts } from '../lib/iso/management-system'

const HOY = '2026-12-31'
const ANTES = '2026-01-10T10:00:00+00:00'
const base = { createdAt: ANTES, changedAt: ANTES, closedAt: null, closedReason: null }
const issue = (title: string, x: Partial<ContextIssue> = {}): ContextIssue =>
  ({ id: title, kind: 'external', category: 'legal', title, description: '', effect: 'Afecta', ownerProfileId: null, reviewDate: '2027-06-01', ...base, ...x })
const req = (x: Partial<PartyRequirement> = {}): PartyRequirement =>
  ({ id: 'q', requirement: 'Transparencia', source: 'expectation', addressed: true, treatment: 'Aviso', ...base, ...x })
const party = (name: string, requirements: PartyRequirement[], x: Partial<InterestedParty> = {}): InterestedParty =>
  ({ id: name, kind: 'external', type: 'customer', name, notes: '', requirements, ...base, ...x })
const cerrada = { closedAt: '2026-11-01T10:00:00Z', closedReason: 'Ya no aplica' }

const completo: ContextRegistry = {
  issues: [issue('Ley'), issue('Equipo', { kind: 'internal', category: 'people' })],
  climate: { relevant: false, justification: 'Sin efecto', reviewDate: '2027-06-01', createdAt: ANTES, changedAt: ANTES },
  parties: [party('Clientes', [req()])],
}
const propone = (code: string, r: ContextRegistry) =>
  sgaiDataProposal(code, { context: contextFacts(r, HOY) } as SgaiFacts, `${HOY}T10:00:00Z`)?.reason ?? null

test('§4.1 se propone con cuestiones de los dos tipos, el clima valorado y nada vencido', () => {
  assert.match(propone('ISO42001-4.1', completo)!, /1 cuestión externa y 1 interna.*no pertinente/)
  assert.equal(propone('ISO42001-4.1', { ...completo, issues: [completo.issues[0]!] }), null)
  assert.equal(propone('ISO42001-4.1', { ...completo, climate: null }), null)
  assert.equal(propone('ISO42001-4.1', { ...completo, issues: [completo.issues[0]!, { ...completo.issues[1]!, ...cerrada }] }), null)
  // El día de la revisión aún no está vencida.
  assert.notEqual(propone('ISO42001-4.1', { ...completo, climate: { ...completo.climate!, reviewDate: HOY } }), null)
  assert.equal(propone('ISO42001-4.1', { ...completo, climate: { ...completo.climate!, reviewDate: '2026-12-30' } }), null)
  // Una cuestión cerrada no cuenta como vencida.
  assert.notEqual(propone('ISO42001-4.1', { ...completo, issues: [...completo.issues, issue('Vieja', { ...cerrada, reviewDate: '2026-02-01' })] }), null)
})

test('§4.2 se propone con todas las partes con requisitos y todos decididos', () => {
  assert.match(propone('ISO42001-4.2', completo)!, /1 parte interesada registrada, con 1 requisito/)
  assert.equal(propone('ISO42001-4.2', { ...completo, parties: [] }), null)
  assert.equal(propone('ISO42001-4.2', { ...completo, parties: [...completo.parties, party('Personal', [])] }), null)
  assert.equal(propone('ISO42001-4.2', { ...completo, parties: [party('Clientes', [req({ addressed: null })])] }), null)
  assert.notEqual(propone('ISO42001-4.2', { ...completo, parties: [party('Clientes', [req({ addressed: false, treatment: 'No aplica' })])] }), null)
  // Lo cerrado no cuenta, ni a favor ni en contra.
  assert.equal(propone('ISO42001-4.2', { ...completo, parties: [party('Clientes', [req(cerrada)])] }), null)
  assert.notEqual(propone('ISO42001-4.2', { ...completo, parties: [...completo.parties, party('Socio', [], cerrada)] }), null)
})

test('sin poder leer el registro no se propone nada', () => {
  assert.equal(sgaiDataProposal('ISO42001-4.1', { context: null } as SgaiFacts, HOY), null)
})

test('lo que falta se dice en cada pestaña', () => {
  const f = contextPending(contextFacts({ issues: [], climate: null, parties: [] }, HOY))
  assert.equal(f.issues.length, 3)
  assert.deepEqual(f.parties, ['registrar al menos una parte interesada'])
  assert.deepEqual(contextPending(contextFacts(completo, HOY)), { issues: [], parties: [] })
})

test('cambios desde la revisión anterior, sin contar lo de antes', () => {
  const desde = '2026-06-01T10:00:00Z', despues = '2026-07-01T10:00:00+00:00'
  const c = contextChanges({
    issues: [issue('Igual'), issue('Nueva', { createdAt: despues, changedAt: despues }), issue('Cambiada', { changedAt: despues }), issue('Fuera', cerrada),
      issue('Cerrada antes', { closedAt: ANTES, closedReason: 'x' }), issue('Efímera', { createdAt: despues, changedAt: despues, ...cerrada })],
    climate: { ...completo.climate!, changedAt: despues },
    parties: [party('Clientes', [req({ createdAt: despues, changedAt: despues })]), party('Personal', [req(cerrada)]), party('Socio', [req()])],
  }, desde)
  assert.deepEqual(c.issues, { added: ['Nueva'], modified: ['Cambiada'], closed: ['Fuera', 'Efímera'], current: 3 })
  assert.deepEqual(c.parties.modified, ['Clientes', 'Personal'])
  assert.deepEqual(c.climate, { relevant: false, changed: true })
})

test('la revisión por la dirección muestra los cambios y conserva los recuentos', () => {
  const datos = {
    previousReviewAt: '2026-06-01T10:00:00Z', previousActions: {}, systems: { active: 6, highRisk: 2, newSincePrevious: 3, retired: 1 }, authorityRequests: 4,
    incidents: {}, sgai: {}, soa: {}, commitment: {}, literacy: {},
    context: contextChanges({ ...completo, issues: Array.from({ length: 7 }, (_, i) => issue(`C${i}`, { createdAt: '2026-07-01T00:00:00Z' })) }, '2026-06-01T10:00:00Z'),
  } as unknown as ManagementReviewData
  const [, cuestiones, partes] = managementReviewAgenda(datos)
  assert.match(cuestiones!.data_summary!, /7 cuestiones vigentes.*\nNuevas \(7\): C0; C1; C2; C3; C4 y 2 más\.\nCambio climático: no pertinente\.\nSistemas de IA en uso: 6/)
  assert.match(partes!.data_summary!, /1 parte interesada vigente.*Sin cambios desde la revisión del .*\nRequerimientos de la autoridad.*: 4/)
  assert.match(managementReviewAgenda({ ...datos, context: null })[1]!.data_summary!, /No se pudo leer/)
})

test('comprobaciones al guardar', () => {
  const i = { kind: 'external', category: 'legal', title: 'Ley', description: '', effect: 'Afecta', ownerProfileId: null, reviewDate: '2027-01-01' } as const
  assert.equal(issueError(i), null)
  assert.match(issueError({ ...i, category: 'people' })!, /categoría/)
  assert.match(issueError({ ...i, effect: ' ' })!, /afecta/)
  assert.match(issueError({ ...i, reviewDate: '2027-02-31' })!, /fecha/)
  assert.match(climateError({ relevant: false, justification: '', reviewDate: '2027-01-01' })!, /Justifica/)
  assert.match(partyError({ kind: 'external', type: 'customer', name: ' ', notes: '' })!, /nombre/)
  const q = { requirement: 'R', source: 'legal', addressed: null, treatment: '' } as const
  assert.equal(requirementError(q), null)
  assert.match(requirementError({ ...q, addressed: true })!, /cómo/)
  assert.match(requirementError({ ...q, addressed: false })!, /por qué/)
})

test('la revisión toca a los 12 meses', () => assert.equal(defaultReviewDate('2026-12-31T10:00:00Z'), '2027-12-31'))

test('las sugerencias dependen del perfil y no repiten lo registrado', () => {
  const perfil = { sector: 'Banca y Finanzas', size: 'large', geography: ['Espana', 'Francia'], modules: ['AI Act', 'DORA'] }
  const t = issueSuggestions(perfil, []).map((i) => i.title)
  assert.ok(t.some((x) => /financiero/.test(x)) && t.some((x) => /varios países/.test(x)) && !t.some((x) => /datos personales|sanitarios/.test(x)))
  assert.ok(!issueSuggestions(perfil, ['  regulacion de la Inteligencia artificial ']).some((i) => i.title.startsWith('Regulación de la')))
  const p = partySuggestions(perfil, ['Dirección']).map((x) => x.name)
  assert.ok(p.includes('Supervisor financiero') && p.includes('Clientes') && !p.includes('Dirección') && !p.includes('Autoridad de protección de datos'))
  const vacio = { sector: null, size: 'micro', geography: [], modules: [] }
  assert.ok(partySuggestions({ ...vacio, sector: 'Salud' }, []).some((x) => x.name === 'Pacientes'))
  assert.ok(issueSuggestions(vacio, []).some((x) => x.title.startsWith('Equipo reducido')))
  // Todo lo sugerido se puede guardar tal cual, y no cita plazos ni artículos.
  for (const s of issueSuggestions({ ...perfil, modules: ['RGPD', 'DORA', 'ENS', 'MDR/IVDR'] }, [])) {
    assert.equal(issueError({ ...s, description: '', ownerProfileId: null, reviewDate: '2027-01-01' }), null)
    assert.doesNotMatch(s.title + s.effect, /\bart\.|\d/i)
  }
  for (const s of partySuggestions(perfil, [])) assert.equal(requirementError({ ...s, addressed: null, treatment: '' }), null)
})
