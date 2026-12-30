// Ciclo de revisión de evidencias (B10).
import { test } from 'node:test'
import assert from 'node:assert/strict'

import {
  EVIDENCE_REVIEW_TRANSITIONS,
  statusAfterEdit,
} from '../lib/evidences/review-rules'
import { computeVersionDiff, type EvidenceVersionRecord } from '../lib/evidences/versions'

test('editar el contenido devuelve a borrador lo ya enviado, validado, caducado o rechazado', () => {
  for (const estado of ['pending_review', 'valid', 'expired', 'rejected']) {
    assert.equal(statusAfterEdit(estado, true), 'draft')
  }
  assert.equal(statusAfterEdit('draft', true), 'draft')
})

test('sin cambios de contenido el estado no cambia', () => {
  assert.equal(statusAfterEdit('valid', false), 'valid')
})

test('transiciones del ciclo: aprobar y rechazar se deciden en el circuito (B11g)', () => {
  assert.deepEqual(EVIDENCE_REVIEW_TRANSITIONS.request_review, { from: ['draft', 'rejected'], to: 'pending_review' })
  assert.deepEqual(EVIDENCE_REVIEW_TRANSITIONS.reopen, { from: ['rejected'], to: 'draft' })
  assert.equal('approve' in EVIDENCE_REVIEW_TRANSITIONS, false)
})

test('el historial muestra el cambio de fichero por su nombre', () => {
  const base = {
    id: 'v', evidence_id: 'e', changed_by: null, changed_by_name: null, changed_at: '', change_type: 'edit',
    title: 't', description: null, evidence_type: 'policy', status: 'draft', external_url: null,
    version: null, issued_at: null, expires_at: null, validation_notes: null,
  } as EvidenceVersionRecord
  const diffs = computeVersionDiff(
    { ...base, storage_path: 'org/1/evidences/e/v1.pdf' },
    { ...base, storage_path: 'org/1/evidences/e/v2.pdf' },
  )
  assert.deepEqual(diffs, [{ field: 'storage_path', label: 'Fichero', from: 'v1.pdf', to: 'v2.pdf' }])
})

test('una evidencia sustituida no vuelve a borrador ni entra en el ciclo de revisión (C-05)', () => {
  assert.equal(statusAfterEdit('superseded', true), 'superseded')
  for (const t of Object.values(EVIDENCE_REVIEW_TRANSITIONS)) assert.ok(!t.from.includes('superseded'))
})
