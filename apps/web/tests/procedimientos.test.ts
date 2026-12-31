// Procedimientos del sistema de gestión (C-25): nombres, series, texto de partida y propuestas de A.6.1.3 y A.9.2.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import {
  groupBySeries, isValidSeries, orgDocumentHref, PROCEDURE_NAME_MAX, PROCEDURE_STARTERS, procedureName,
} from '../lib/documents/org-procedures'
import { procedureControlProposal } from '../lib/soa/proposals'

const S1 = '3f0c1a52-7b1e-4c55-9d5e-0a1b2c3d4e5f'
const S2 = '4f0c1a52-7b1e-4c55-9d5e-0a1b2c3d4e5f'

test('solo los procedimientos propios llevan serie', () => {
  assert.equal(isValidSeries('procedure', S1), true)
  assert.equal(isValidSeries('procedure', null), false)
  assert.equal(isValidSeries('procedure', 'x'), false)
  assert.equal(isValidSeries('ai_policy', null), true)
  assert.equal(isValidSeries('responsible_use', S1), false)
  assert.equal(orgDocumentHref('procedure', S1), `/plantillas/sgai-iso42001/documentos/procedure/${S1}`)
  assert.equal(orgDocumentHref('responsible_use'), '/plantillas/sgai-iso42001/documentos/responsible_use')
})

test('el nombre se limpia, es obligatorio y no se repite aunque cambien mayúsculas o tildes', () => {
  assert.deepEqual(procedureName('  Gestión   de copias ', []), { name: 'Gestión de copias' })
  assert.ok('error' in procedureName('   ', []))
  assert.ok('error' in procedureName('a'.repeat(PROCEDURE_NAME_MAX + 1), []))
  assert.ok('error' in procedureName('gestion de copias', ['Gestión de copias']))
  assert.ok('name' in procedureName('Gestión de copias', ['Gestión de accesos']))
})

test('las versiones se agrupan por procedimiento, la más reciente primero', () => {
  const fila = (series_id: string | null, version: number) => ({ series_id, version })
  assert.deepEqual(groupBySeries([fila(S1, 1), fila(null, 1), fila(S2, 1), fila(S1, 2)]), [
    { seriesId: S1, versions: [fila(S1, 2), fila(S1, 1)] },
    { seriesId: S2, versions: [fila(S2, 1)] },
  ])
})

test('el texto de partida solo rellena apartados que existen en la plantilla', () => {
  const sql = readFileSync('../../supabase/migrations/20261231120000_procedimientos.sql', 'utf8')
  for (const [key, textos] of Object.entries(PROCEDURE_STARTERS)) {
    assert.ok(sql.includes(`NULL, '${key}', 1`), key)
    for (const ref of Object.keys(textos)) assert.ok(sql.includes(`"ref": "${ref}", "kind": "field"`), ref)
  }
  assert.equal(PROCEDURE_STARTERS.procedure, undefined)
})

const hecho = { version: 2, approvedAt: '2026-03-10T10:00:00Z', reviewDue: '2027-03-10' as string | null, evidenceId: 'e1' }
const control = (code: string, cambios = {}) => ({ code, isApplicable: true, status: 'in_progress', ...cambios })
const HOY = '2026-12-30'

test('cada procedimiento aprobado propone su control con su PDF', () => {
  const p = procedureControlProposal(control('A.6.1.3'), hecho, HOY)!
  assert.equal(p.reason, 'Procedimiento «Desarrollo responsable de la IA», versión 2, aprobado el 10/3/2026.')
  assert.equal(p.evidenceId, 'e1')
  assert.match(procedureControlProposal(control('A.9.2'), hecho, HOY)!.reason, /«Uso responsable de la IA»/)
})

test('no propone sin procedimiento vigente, ni en otros controles, cerrados o que no aplican', () => {
  assert.equal(procedureControlProposal(control('A.9.2'), null, HOY), null)
  assert.equal(procedureControlProposal(control('A.9.2'), { ...hecho, reviewDue: '2026-12-29' }, HOY), null)
  assert.equal(procedureControlProposal(control('A.9.3'), hecho, HOY), null)
  assert.equal(procedureControlProposal(control('A.9.2', { status: 'implemented' }), hecho, HOY), null)
  assert.equal(procedureControlProposal(control('A.9.2', { isApplicable: false }), hecho, HOY), null)
})
