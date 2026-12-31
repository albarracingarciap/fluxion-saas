// Documento de alcance del sistema de gestión (C-07): lo que pone la aplicación y los cambios de sistemas.
import { test } from 'node:test'
import assert from 'node:assert/strict'

import { scopeChange, scopeChangeText, scopeDocumentData, systemsInScope } from '../lib/documents/org-scope'
import type { ContextRegistry } from '../lib/iso/context'

const s = (id: string, tags: string[] | null = null, status: string | null = 'produccion') => ({ id, name: `Sistema ${id}`, tags, status })
const t = { createdAt: '2026-01-01T00:00:00Z', changedAt: '2026-01-01T00:00:00Z', closedAt: null, closedReason: null }
const cerrado = { ...t, closedAt: '2026-02-01T00:00:00Z', closedReason: 'x' }
const vacio: ContextRegistry = { issues: [], climate: null, parties: [] }
const datos = (context: ContextRegistry, systems = [s('B'), s('A')], tags: string[] = []) =>
  scopeDocumentData({ systems, tags, context, now: '2026-06-01T10:00:00Z' })

test('sin etiquetas entran todos los no retirados; con ellas, los que llevan alguna', () => {
  const todos = [s('A', ['rrhh']), s('B'), s('C', ['rrhh'], 'retirado'), s('D', ['ventas'])]
  assert.deepEqual(systemsInScope(todos, []).map((x) => x.id), ['A', 'B', 'D'])
  assert.deepEqual(systemsInScope(todos, ['rrhh']).map((x) => x.id), ['A'])
})

test('los sistemas salen por orden, con su criterio, y se guarda solo su id y su nombre', () => {
  const d = datos(vacio)
  assert.equal(d.sections['ALC.1.4'], '2 sistemas de IA:\n- Sistema A\n- Sistema B\nCriterio: todos los sistemas no retirados del inventario.')
  assert.deepEqual(d.systems, [{ id: 'A', name: 'Sistema A' }, { id: 'B', name: 'Sistema B' }])
  assert.match(datos(vacio, [s('A')], ['rrhh', 'ventas']).sections['ALC.1.4']!, /^1 sistema de IA:[^]*etiquetas rrhh, ventas\.$/)
})

test('sin datos, los tres apartados quedan sin cubrir', () => {
  assert.deepEqual(Object.values(datos(vacio, []).sections), [null, null, null])
})

test('solo cuenta lo vigente del contexto, y se dice si se atiende cada requisito', () => {
  const q = (requirement: string, addressed: boolean | null, extra: typeof t | typeof cerrado = t) => ({ ...extra, id: requirement, requirement, source: 'legal' as const, addressed, treatment: 'x' })
  const r: ContextRegistry = {
    issues: [
      { ...t, id: '1', kind: 'internal', category: 'people', title: 'Formación', description: '', effect: 'Condiciona\nel uso', ownerProfileId: null, reviewDate: '2027-01-01' },
      { ...t, id: '2', kind: 'external', category: 'legal', title: 'Regulación', description: '', effect: 'Obliga', ownerProfileId: null, reviewDate: '2027-01-01' },
      { ...cerrado, id: '3', kind: 'external', category: 'legal', title: 'Antigua', description: '', effect: 'x', ownerProfileId: null, reviewDate: '2027-01-01' },
    ],
    climate: { relevant: false, justification: 'Sin efecto', reviewDate: '2027-01-01', createdAt: t.createdAt, changedAt: t.changedAt },
    parties: [
      { ...t, id: 'p', kind: 'external', type: 'customer', name: 'Clientes', notes: '', requirements: [q('Claridad', true), q('Rapidez', false), q('Precio', null), q('Viejo', true, cerrado)] },
      { ...t, id: 'q', kind: 'internal', type: 'management', name: 'Dirección', notes: '', requirements: [] },
      { ...cerrado, id: 'z', kind: 'external', type: 'other', name: 'Antigua', notes: '', requirements: [] },
    ],
  }
  const { sections } = datos(r)
  assert.equal(sections['ALC.2.1'], 'Cuestiones externas:\n- Regulación. Obliga\nCuestiones internas:\n- Formación. Condiciona el uso\nCambio climático: no pertinente. Sin efecto')
  assert.equal(sections['ALC.2.2'], 'Clientes (Clientes, externa):\n- Claridad (se atiende)\n- Rapidez (no se atiende)\n- Precio (sin decidir si se atiende)\nDirección (Dirección y propiedad, interna): sin requisitos registrados.')
})

test('avisa de los sistemas que entran o salen, no de un cambio de nombre', () => {
  assert.equal(scopeChange([s('A'), s('B')], [{ id: 'B', name: 'Otro nombre' }, s('A')]), null)
  const c = scopeChange([s('A'), s('B')], [s('A'), s('C'), s('D')])!
  assert.deepEqual(c, { added: ['Sistema C', 'Sistema D'], removed: ['Sistema B'] })
  assert.equal(scopeChangeText(c), 'Entran: Sistema C, Sistema D. Sale: Sistema B.')
})
