// Mapa de la aplicación: áreas, pestañas y ubicación de cada pantalla (lib/navigation/areas.ts).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { AREAS, ROUTES, isTabActive, resolveLocation, visibleTabs } from '../lib/navigation/areas'

const rotulos = (ruta: string, tab?: string, sistema?: string) =>
  resolveLocation(ruta, tab, sistema).trail.map((c) => c.label)

test('toda pantalla de la aplicación tiene ubicación, y no sobra ninguna', () => {
  const raiz = fileURLToPath(new URL('../app/(app)/', import.meta.url))
  const pantallas = readdirSync(raiz, { recursive: true })
    .map((f) => String(f).replaceAll('\\', '/'))
    .filter((f) => f.endsWith('/page.tsx'))
    .map((f) => `/${f.slice(0, -'/page.tsx'.length)}`)
  assert.deepEqual(Object.keys(ROUTES).sort(), pantallas.sort())
})

test('las pantallas retiradas solo redirigen, para que sirvan los enlaces guardados', () => {
  for (const ruta of [
    'inventario/[id]/clasificacion',
    'inventario/[id]/fmea/[evaluationId]/plan/summary',
    'inventario/[id]/anexo-iv',
    'inventario/[id]/technical-dossier',
    'planes/revisiones-pendientes',
  ]) {
    const codigo = readFileSync(new URL(`../app/(app)/${ruta}/page.tsx`, import.meta.url), 'utf8')
    assert.match(codigo, /^\s*redirect\(/m, ruta)
    assert.doesNotMatch(codigo, /return \(/, ruta)
  }
})

test('son ocho áreas y todas sus pestañas llevan a una pantalla de la misma área', () => {
  assert.equal(AREAS.length, 8)
  for (const area of AREAS) {
    for (const href of [area.href, ...area.tabs.map((t) => t.href)]) {
      const [ruta, consulta] = href.split('?')
      assert.equal(ROUTES[ruta]?.area, area.key, href)
      const tab = new URLSearchParams(consulta).get('tab')
      const activas = area.tabs.filter((t) => isTabActive(t, ruta, tab))
      assert.equal(activas.length, area.tabs.length ? 1 : 0, href)
    }
  }
})

test('la ruta usa el nombre del sistema y enlaza los niveles anteriores', () => {
  const { trail, systemId } = resolveLocation('/inventario/s1/fmea/e1/comparar', null, 'Asistente demo')
  assert.equal(systemId, 's1')
  assert.deepEqual(trail, [
    { label: 'Sistemas de IA', href: '/inventario' },
    { label: 'Asistente demo', href: '/inventario/s1' },
    { label: 'Modos de fallo', href: '/inventario/s1/fmea/e1/evaluar' },
    { label: 'Comparativa', href: null },
  ])
  assert.deepEqual(rotulos('/inventario/s1/expediente/fria'), ['Sistemas de IA', 'Sistema', 'FRIA'])
})

test('una ruta literal gana a la de un detalle', () => {
  assert.deepEqual(rotulos('/inventario/nuevo'), ['Sistemas de IA', 'Nuevo sistema'])
  assert.equal(resolveLocation('/inventario/nuevo').systemId, null)
  assert.deepEqual(rotulos('/gaps/snapshots/compare'), ['Riesgos y tratamiento', 'Gaps', 'Instantáneas', 'Comparativa'])
})

test('la portada de un área no se repite en la ruta', () => {
  assert.deepEqual(resolveLocation('/dashboard').trail, [{ label: 'Inicio', href: null }])
  assert.deepEqual(rotulos('/inventario'), ['Sistemas de IA'])
  assert.deepEqual(rotulos('/ajustes', 'webhooks'), ['Administración', 'Conectores y avisos'])
  assert.deepEqual(rotulos('/perfil'), ['Mi perfil'])
  assert.deepEqual(rotulos('/no-existe'), [])
})

test('las pestañas dependen de los roles y solo salen en las portadas', () => {
  const ver = (ruta: string, role: string, tab: string | null = null, showDiscoveries = false) =>
    visibleTabs(ruta, tab, { holder: { role }, showDiscoveries }).map((t) => t.label)

  assert.deepEqual(ver('/organizacion', 'viewer'), ['Organización', 'Usuarios y roles', 'Catálogos'])
  assert.ok(ver('/organizacion', 'caio').includes('Flujos de aprobación'))
  assert.ok(!ver('/organizacion', 'caio').includes('Seguridad y auditoría'))
  assert.equal(ver('/ajustes', 'org_admin', 'auditoria').length, 6)
  assert.deepEqual(ver('/datos/modos-de-fallo', 'org_admin'), [])
  assert.deepEqual(ver('/inventario', 'org_admin'), [])
  assert.deepEqual(ver('/inventario', 'org_admin', null, true), ['Sistemas', 'Descubrimientos'])
})

test('los documentos de la organización cuelgan de ISO 42001 con su nombre (C-04)', () => {
  assert.deepEqual(rotulos('/plantillas/sgai-iso42001/documentos/ai_policy').slice(-2), ['Documentos', 'Política de IA'])
  assert.deepEqual(rotulos('/plantillas/sgai-iso42001/documentos/procedure/3f0c1a52-7b1e-4c55-9d5e-0a1b2c3d4e5f').slice(-2), ['Documentos', 'Procedimiento'])
})
