/**
 * Mapa de la aplicación (rediseño, fase 1): las ocho áreas del menú, sus
 * pestañas y la ubicación de cada pantalla.
 *
 * Única fuente del menú lateral, de las pestañas de área y de la ruta de la
 * barra superior. Las direcciones no cambian al reorganizar el menú: siguen
 * sirviendo los enlaces guardados, los de los correos y los de los avisos.
 *
 * Toda pantalla de `app/(app)` debe estar en ROUTES: lo comprueba
 * `tests/navegacion.test.ts`. Módulo puro.
 */
import { hasAnyRole, type RoleHolder } from '@/lib/auth/roles'
import { ORG_TEMPLATE_META, TEMPLATE_META, isOrgTemplateKey, isTemplateKey } from '@/lib/documents/templates'

export type AreaKey =
  | 'inicio' | 'sistemas' | 'riesgos' | 'iso' | 'evidencias' | 'trabajo' | 'operacion' | 'administracion'

export type AreaTab = {
  label: string
  href: string
  /** Otras pantallas en las que también está activa: las vistas de una misma pestaña. */
  also?: readonly string[]
  /** Solo con un módulo que produzca descubrimientos. */
  needsDiscoveries?: boolean
  /** Roles que la ven. Sin definir: todos. */
  roles?: readonly string[]
}

export type Area = { key: AreaKey; label: string; sub: string; href: string; tabs: AreaTab[] }

// ── Configuración de la organización (/ajustes) ─────────────────────────────

export type SettingsTab = 'aprobaciones' | 'conectores' | 'api' | 'webhooks' | 'canales' | 'auditoria' | 'seguridad'

export type SettingsGroup = {
  label: string
  description: string
  tabs: readonly SettingsTab[]
  roles: readonly string[]
}

/** Los mismos permisos que tenía Ajustes › Workspace (B11c, A15). */
export const SETTINGS_GROUPS: readonly SettingsGroup[] = [
  {
    label: 'Flujos de aprobación',
    description: 'Quién aprueba qué, y en qué orden.',
    tabs: ['aprobaciones'],
    roles: ['org_admin', 'sgai_manager', 'caio'],
  },
  {
    label: 'Conectores y avisos',
    description: 'Cómo se integra la organización con otros sistemas y a dónde envía sus avisos.',
    tabs: ['conectores', 'canales', 'api', 'webhooks'],
    roles: ['org_admin'],
  },
  {
    label: 'Seguridad y auditoría',
    description: 'Registro de actividad, retención de datos y seguridad de acceso.',
    tabs: ['auditoria', 'seguridad'],
    roles: ['org_admin'],
  },
]

export function settingsGroupOf(tab: string | null | undefined): SettingsGroup | null {
  return SETTINGS_GROUPS.find((g) => (g.tabs as readonly string[]).includes(tab ?? '')) ?? null
}

export function canSeeSettingsGroup(holder: RoleHolder, group: SettingsGroup): boolean {
  return hasAnyRole(holder, group.roles)
}

const settingsHref = (group: SettingsGroup) => `/ajustes?tab=${group.tabs[0]}`

// ── Áreas ───────────────────────────────────────────────────────────────────

export const AREAS: readonly Area[] = [
  { key: 'inicio', label: 'Inicio', sub: 'Dónde estás y qué falta', href: '/dashboard', tabs: [] },
  {
    key: 'sistemas', label: 'Sistemas de IA', sub: 'AI Act, paso a paso', href: '/inventario',
    tabs: [
      { label: 'Sistemas', href: '/inventario' },
      { label: 'Descubrimientos', href: '/inventario/descubrimientos', needsDiscoveries: true },
    ],
  },
  {
    key: 'riesgos', label: 'Riesgos y tratamiento', sub: 'Todos los sistemas', href: '/evaluaciones',
    tabs: [
      { label: 'Evaluaciones', href: '/evaluaciones' },
      { label: 'Planes', href: '/planes' },
      { label: 'Gaps', href: '/gaps' },
    ],
  },
  {
    key: 'iso', label: 'ISO 42001', sub: 'Sistema de gestión', href: '/plantillas/sgai-iso42001',
    tabs: [
      { label: 'Sistema de gestión', href: '/plantillas/sgai-iso42001' },
      { label: 'Contexto', href: '/plantillas/sgai-iso42001/contexto' },
      { label: 'Declaración de Aplicabilidad', href: '/plantillas/soa-iso42001' },
      { label: 'Documentos', href: '/plantillas/sgai-iso42001/documentos' },
    ],
  },
  { key: 'evidencias', label: 'Evidencias', sub: 'Lo que lo demuestra', href: '/evidencias', tabs: [] },
  {
    key: 'trabajo', label: 'Mi trabajo', sub: 'Tareas y aprobaciones', href: '/tareas',
    tabs: [
      { label: 'Tareas', href: '/tareas', also: ['/kanban', '/tareas/calendario'] },
      { label: 'Aprobaciones', href: '/aprobaciones' },
    ],
  },
  {
    key: 'operacion', label: 'Operación', sub: 'Incidentes y supervisión', href: '/incidentes',
    tabs: [
      { label: 'Incidentes', href: '/incidentes' },
      { label: 'Supervisión humana', href: '/supervision' },
      { label: 'Uso y coste', href: '/observabilidad' },
    ],
  },
  {
    key: 'administracion', label: 'Administración', sub: 'Roles, flujos y catálogos', href: '/organizacion',
    tabs: [
      { label: 'Organización', href: '/organizacion' },
      { label: 'Usuarios y roles', href: '/usuarios' },
      ...SETTINGS_GROUPS.map((g) => ({ label: g.label, href: settingsHref(g), roles: g.roles })),
      { label: 'Catálogos', href: '/datos' },
    ],
  },
]

// ── Pantallas ───────────────────────────────────────────────────────────────

/** `area: null`: pantallas de la barra superior, fuera de las áreas. */
type RouteDef = { area: AreaKey | null; label: string; parent?: string }

const SISTEMA = '/inventario/[id]'

export const ROUTES: Readonly<Record<string, RouteDef>> = {
  '/dashboard': { area: 'inicio', label: 'Inicio' },
  '/notificaciones': { area: null, label: 'Notificaciones' },
  '/perfil': { area: null, label: 'Mi perfil' },

  '/inventario': { area: 'sistemas', label: 'Sistemas de IA' },
  '/inventario/nuevo': { area: 'sistemas', label: 'Nuevo sistema' },
  '/inventario/descubrimientos': { area: 'sistemas', label: 'Descubrimientos' },
  '/cuestionario-preliminar': { area: 'sistemas', label: 'Cuestionario preliminar' },
  '/cuestionario-preliminar/nuevo': { area: 'sistemas', label: 'Nuevo', parent: '/cuestionario-preliminar' },
  '/cuestionario-preliminar/[id]': { area: 'sistemas', label: 'Respuestas', parent: '/cuestionario-preliminar' },
  [SISTEMA]: { area: 'sistemas', label: 'Sistema' },
  '/inventario/[id]/editar': { area: 'sistemas', label: 'Editar datos', parent: SISTEMA },
  '/inventario/[id]/clasificacion': { area: 'sistemas', label: 'Clasificación AI Act', parent: SISTEMA },
  '/inventario/[id]/riesgos-negocio': { area: 'sistemas', label: 'Riesgos de negocio', parent: SISTEMA },
  '/inventario/[id]/operacion': { area: 'sistemas', label: 'Datos de entrada y vigilancia', parent: SISTEMA },
  '/inventario/[id]/expediente/[key]': { area: 'sistemas', label: 'Documento', parent: SISTEMA },
  '/inventario/[id]/aisia/[assessmentId]': { area: 'sistemas', label: 'AISIA', parent: SISTEMA },
  '/inventario/[id]/anexo-iv': { area: 'sistemas', label: 'Anexo IV', parent: SISTEMA },
  '/inventario/[id]/fmea': { area: 'sistemas', label: 'Modos de fallo', parent: SISTEMA },
  '/inventario/[id]/fmea/[evaluationId]/evaluar': { area: 'sistemas', label: 'Modos de fallo', parent: SISTEMA },
  '/inventario/[id]/fmea/[evaluationId]/comparar': {
    area: 'sistemas', label: 'Comparativa', parent: '/inventario/[id]/fmea/[evaluationId]/evaluar',
  },
  '/inventario/[id]/fmea/[evaluationId]/plan': { area: 'sistemas', label: 'Plan de tratamiento', parent: SISTEMA },
  '/inventario/[id]/fmea/[evaluationId]/plan/summary': {
    area: 'sistemas', label: 'Resumen', parent: '/inventario/[id]/fmea/[evaluationId]/plan',
  },
  '/inventario/[id]/gap-report': { area: 'sistemas', label: 'Informe de gaps', parent: SISTEMA },
  '/inventario/[id]/gap-report/snapshots/[snapshotId]': {
    area: 'sistemas', label: 'Instantánea', parent: '/inventario/[id]/gap-report',
  },
  '/inventario/[id]/eu-registry': { area: 'sistemas', label: 'Registro UE', parent: SISTEMA },
  '/inventario/[id]/eu-registry/snapshots/[snapshotId]': {
    area: 'sistemas', label: 'Instantánea', parent: '/inventario/[id]/eu-registry',
  },
  '/inventario/[id]/technical-dossier': { area: 'sistemas', label: 'Dossier técnico', parent: SISTEMA },
  '/inventario/[id]/technical-dossier/snapshots/[snapshotId]': {
    area: 'sistemas', label: 'Instantánea', parent: '/inventario/[id]/technical-dossier',
  },

  '/evaluaciones': { area: 'riesgos', label: 'Evaluaciones' },
  '/planes': { area: 'riesgos', label: 'Planes' },
  '/planes/revisiones-pendientes': { area: 'riesgos', label: 'Revisiones pendientes', parent: '/planes' },
  '/gaps': { area: 'riesgos', label: 'Gaps' },
  '/gaps/excluded': { area: 'riesgos', label: 'Excluidos', parent: '/gaps' },
  '/gaps/snapshots': { area: 'riesgos', label: 'Instantáneas', parent: '/gaps' },
  '/gaps/snapshots/[snapshotId]': { area: 'riesgos', label: 'Instantánea', parent: '/gaps/snapshots' },
  '/gaps/snapshots/compare': { area: 'riesgos', label: 'Comparativa', parent: '/gaps/snapshots' },

  '/plantillas/sgai-iso42001': { area: 'iso', label: 'Sistema de gestión' },
  '/plantillas/soa-iso42001': { area: 'iso', label: 'Declaración de Aplicabilidad' },
  '/plantillas/sgai-iso42001/contexto': { area: 'iso', label: 'Contexto' },
  '/plantillas/sgai-iso42001/documentos': { area: 'iso', label: 'Documentos' },
  '/plantillas/sgai-iso42001/documentos/[key]': { area: 'iso', label: 'Documento', parent: '/plantillas/sgai-iso42001/documentos' },
  '/plantillas/sgai-iso42001/documentos/[key]/[series]': { area: 'iso', label: 'Procedimiento', parent: '/plantillas/sgai-iso42001/documentos' },

  '/evidencias': { area: 'evidencias', label: 'Evidencias' },
  '/evidencias/[id]': { area: 'evidencias', label: 'Detalle' },

  '/tareas': { area: 'trabajo', label: 'Tareas' },
  '/kanban': { area: 'trabajo', label: 'Tablero', parent: '/tareas' },
  '/tareas/calendario': { area: 'trabajo', label: 'Calendario', parent: '/tareas' },
  '/tareas/metricas': { area: 'trabajo', label: 'Métricas', parent: '/tareas' },
  '/tareas/recurrentes': { area: 'trabajo', label: 'Recurrentes', parent: '/tareas' },
  '/tareas/plantillas': { area: 'trabajo', label: 'Plantillas', parent: '/tareas' },
  '/aprobaciones': { area: 'trabajo', label: 'Aprobaciones' },

  '/incidentes': { area: 'operacion', label: 'Incidentes' },
  '/incidentes/[id]': { area: 'operacion', label: 'Detalle', parent: '/incidentes' },
  '/incidentes/requerimientos/[id]': { area: 'operacion', label: 'Requerimiento', parent: '/incidentes' },
  '/supervision': { area: 'operacion', label: 'Supervisión humana' },
  '/observabilidad': { area: 'operacion', label: 'Uso y coste' },
  '/observabilidad/presupuestos': { area: 'operacion', label: 'Presupuestos', parent: '/observabilidad' },
  '/observabilidad/tarifas': { area: 'operacion', label: 'Tarifas', parent: '/observabilidad' },

  '/organizacion': { area: 'administracion', label: 'Organización' },
  '/organizacion/sesiones/[id]': { area: 'administracion', label: 'Sesión de comité', parent: '/organizacion' },
  '/usuarios': { area: 'administracion', label: 'Usuarios y roles' },
  '/ajustes': { area: 'administracion', label: 'Configuración' },
  '/datos': { area: 'administracion', label: 'Catálogos' },
  '/datos/modos-de-fallo': { area: 'administracion', label: 'Modos de fallo', parent: '/datos' },
  '/datos/medidas': { area: 'administracion', label: 'Medidas de control', parent: '/datos' },
  '/datos/tipos-de-evidencia': { area: 'administracion', label: 'Tipos de evidencia', parent: '/datos' },
  '/datos/obligaciones': { area: 'administracion', label: 'Obligaciones', parent: '/datos' },
  '/datos/mappings/obligacion-evidencia': { area: 'administracion', label: 'Obligación ↔ Evidencia', parent: '/datos' },
  '/datos/mappings/modo-medida': { area: 'administracion', label: 'Modo ↔ Medida', parent: '/datos' },
  '/datos/mappings/plantilla-anexo-a': { area: 'administracion', label: 'Plantilla ↔ Anexo A', parent: '/datos' },
  '/datos/relaciones-causales': { area: 'administracion', label: 'Relaciones causales', parent: '/datos' },
  '/datos/catalogo-causal': { area: 'administracion', label: 'Grafo causal', parent: '/datos' },
}

// ── Ubicación ───────────────────────────────────────────────────────────────

/** `href` nulo en la pantalla actual. */
export type Crumb = { label: string; href: string | null }

export type Location = { area: Area | null; trail: Crumb[]; systemId: string | null }

/** Una ruta literal gana a otra con parámetros: `/inventario/nuevo` no es un sistema. */
const PATTERNS = Object.keys(ROUTES).sort((a, b) => a.split('[').length - b.split('[').length)

function matchRoute(pathname: string): { pattern: string; params: Record<string, string> } | null {
  const partes = pathname.split('/').filter(Boolean)
  for (const pattern of PATTERNS) {
    const claves = pattern.split('/').filter(Boolean)
    if (claves.length !== partes.length) continue
    const params: Record<string, string> = {}
    const coincide = claves.every((clave, i) => {
      if (!clave.startsWith('[')) return clave === partes[i]
      params[clave.slice(1, -1)] = partes[i]
      return true
    })
    if (coincide) return { pattern, params }
  }
  return null
}

/**
 * Dónde está la pantalla: área y ruta hasta ella. `systemName` sustituye a
 * «Sistema» cuando ya se conoce el nombre.
 */
export function resolveLocation(pathname: string | null, tab?: string | null, systemName?: string | null): Location {
  const match = matchRoute(pathname ?? '')
  if (!match) return { area: null, trail: [], systemId: null }

  const { params } = match
  const area = AREAS.find((a) => a.key === ROUTES[match.pattern].area) ?? null

  const labelOf = (pattern: string) => {
    if (pattern === SISTEMA && systemName) return systemName
    if (pattern === '/ajustes') return settingsGroupOf(tab)?.label ?? ROUTES[pattern].label
    if (pattern.endsWith('/expediente/[key]') && isTemplateKey(params.key)) return TEMPLATE_META[params.key].label
    if (pattern.endsWith('/documentos/[key]') && isOrgTemplateKey(params.key)) return ORG_TEMPLATE_META[params.key].label
    return ROUTES[pattern].label
  }

  const trail: Crumb[] = []
  for (let p: string | undefined = match.pattern; p; p = ROUTES[p].parent) {
    // La portada de un área sin pestañas, o la lista de sistemas, es la propia área.
    if (area && p === area.href && ROUTES[p].label === area.label) break
    const href = p.replace(/\[(\w+)\]/g, (_, clave: string) => params[clave])
    trail.unshift({ label: labelOf(p), href: trail.length === 0 ? null : href })
  }
  if (area) trail.unshift({ label: area.label, href: trail.length === 0 ? null : area.href })

  return { area, trail, systemId: match.pattern.startsWith(SISTEMA) ? params.id : null }
}

// ── Pestañas ────────────────────────────────────────────────────────────────

export function isTabActive(tab: AreaTab, pathname: string | null, currentTab: string | null): boolean {
  const [ruta, consulta] = tab.href.split('?')
  if (tab.also?.includes(pathname ?? '')) return true
  if (pathname !== ruta) return false
  if (!consulta) return true
  return settingsGroupOf(currentTab)?.label === tab.label
}

/**
 * Pestañas que se muestran en una pantalla. Solo en las portadas del área: más
 * adentro basta con la ruta. Con una sola pestaña no aportan nada.
 */
export function visibleTabs(
  pathname: string | null,
  currentTab: string | null,
  ctx: { holder: RoleHolder; showDiscoveries: boolean }
): AreaTab[] {
  const area = resolveLocation(pathname).area
  if (!area) return []
  const tabs = area.tabs.filter((t) =>
    (!t.needsDiscoveries || ctx.showDiscoveries) && (!t.roles || hasAnyRole(ctx.holder, t.roles)))
  return tabs.length > 1 && area.tabs.some((t) => isTabActive(t, pathname, currentTab)) ? tabs : []
}
