---
id: FUN-INVENTARIO
titulo: Inventario
tipo: funcional
modulo: inventario
audiencia: tecnica
version: 0.3
fuente:
  - apps/web/app/(app)/inventario/page.tsx
  - apps/web/app/(app)/inventario/systems-table-client.tsx
  - apps/web/components/inventory/StepProgress.tsx
  - apps/web/lib/evaluation-status/stages.ts
  - apps/web/lib/supabase/middleware.ts
  - apps/web/lib/ai-act/server.ts
---

# Inventario

Listado de todos los [sistemas de IA](../glosario.md#sistema-de-ia) de la organización, con el paso
en el que está cada uno, lo que le falta, búsqueda y filtros.

## Propósito

Consultar el [inventario de sistemas de IA](../glosario.md#inventario-de-sistemas-de-ia), localizar un
sistema y abrir su ficha, o dar de alta uno nuevo.

## Acceso y permisos

- **Ruta:** `/inventario`
- **Navegación:** **Sistemas de IA**. También desde el [Dashboard](dashboard.md), el
  análisis de brechas, la biblioteca de evidencias, las evaluaciones y los planes.
- **Disponibilidad:** Core.

| Rol | Ver | Acciones permitidas |
|---|---|---|
| Todos los roles | Todos los sistemas de la organización | Abrir la ficha, registrar un sistema |

Requiere sesión y onboarding completado.

## Campos

### Tabla «Todos los sistemas»

Orden: de más reciente a más antiguo. Sin paginación.

| Columna | Descripción y valores | Origen (`tabla.columna`) |
|---|---|---|
| **Sistema** | Nombre, dominio, responsable y versión. Dominios: Finanzas y Banca, Seguros, Crédito y Scoring, Salud y Medicina, RRHH y Empleo, Educación, Seguridad Pública, Justicia y Legal, Migración, Infraestructura Crítica, Marketing, Operaciones, Atención al Cliente, Cumplimiento, Otro | `ai_systems.name`, `domain`, `version`; el responsable designado (`owner_profile_id`) o, si no hay, el texto `ai_owner` |
| **Nivel de riesgo** | Prohibido · Alto Riesgo · Riesgo Limitado · Riesgo Mínimo · Pendiente · Fuera del ámbito · No es un sistema de IA. El [ámbito del AI Act](../glosario.md#ámbito-del-ai-act) manda sobre el nivel: si el sistema está fuera del ámbito o no es un sistema de IA, se muestra eso y no el nivel. Si la organización es proveedora de un modelo GPAI (categoría GPAI), se añade la etiqueta **GPAI** (texto de ayuda: «Proveedor de modelo de IA de uso general») | `ai_systems.aiact_scope` y `aiact_risk_level` ([nivel de riesgo AI Act](../glosario.md#nivel-de-riesgo-ai-act)); la etiqueta, `ai_systems.is_gpai` ([categoría GPAI](../glosario.md#categoría-gpai)) |
| **Paso actual** | Paso del recorrido, con un tramo por paso; «Vigente», «No vigente», «Retirar o rediseñar», «Retirado», «Fuera del ámbito del AI Act» o «No es un sistema de IA» | Calculado: el mismo que en la [ficha](ficha-sistema.md) y en [Inicio](dashboard.md) (`lib/evaluation-status/`) |
| **Qué falta** | Lo siguiente que hay que hacer, con enlace a donde se completa; debajo, en rojo, lo vencido. Si no falta nada: «Está al día», «No se le exige nada más» o «Ya no se usa» | Ídem |
| **Estado** | Producción · Desarrollo · Piloto · Deprecado · Retirado. Si el uso está suspendido, se añade la etiqueta **Suspendido** (B25a, AI Act, Art. 26.5) | `ai_systems.status`; la etiqueta, una fila activa de `system_use_suspensions` |

GPAI no es un nivel de riesgo: es una categoría aparte, que se suma al nivel. Los sistemas que tenían
GPAI como nivel pasaron a la categoría GPAI con el nivel «Pendiente» y la marca «Pendiente de revisar con
el motor nuevo» (B13d); se ven como «Pendiente» con la etiqueta **GPAI**.

Filtros, que se aplican en el navegador y no se guardan en la URL:

| Filtro | Valores |
|---|---|
| **Buscar sistema...** | Texto sobre el nombre |
| **AI Act** | Prohibido · Alto Riesgo · Riesgo Limitado · Riesgo Mínimo · Pendiente · Fuera del ámbito · No es un sistema de IA (los valores de la columna Nivel de riesgo) · **Categoría GPAI**, que muestra los sistemas con la etiqueta GPAI, sea cual sea su nivel |
| **Paso actual** | Los siete pasos. «7. Vigente» incluye los no vigentes |
| **Estado** | Los cinco estados |

Con algún filtro activo se muestra el número de resultados.

## Acciones

| Acción | Quién | Qué hace | Efectos |
|---|---|---|---|
| **+ Nuevo sistema** / **Registrar primer sistema** | Todos | Navega a [Alta de sistema](inventario-alta.md) | — |
| Nombre del sistema o **Abrir** | Todos | Navega a la [Ficha del sistema](ficha-sistema.md) | — |
| Texto de **Qué falta** | Todos | Navega a la pantalla donde se completa | — |
| **Limpiar filtros** | Todos | Reinicia la búsqueda y los filtros | — |
| **Empezar con un cuestionario** | Todos | Navega a [Cuestionarios preliminares](cuestionario-preliminar.md) | — |

> **Pendiente de definir.** Qué roles pueden dar de alta sistemas. Hoy cualquier miembro puede hacerlo.

## Validaciones

No aplica.

## Estados

El sistema tiene cinco estados (Desarrollo, Piloto, Producción, Deprecado, Retirado), que se cambian
desde la [Edición de la ficha](ficha-sistema-edicion.md). Esta vista solo los muestra. La suspensión del uso no es
un estado: se gestiona en la tarjeta **Uso del sistema** de la [ficha](ficha-sistema.md) y el filtro **Estado** no la tiene en cuenta.

Mensajes cuando no hay nada que mostrar:
- **Sin sistemas:** «Sin sistemas registrados», con un botón para registrar el primero.
- **Sin resultados:** «Ningún sistema coincide con la búsqueda.».

## Vistas relacionadas

- [Alta de sistema](inventario-alta.md), [Ficha del sistema](ficha-sistema.md),
  [Edición de la ficha](ficha-sistema-edicion.md).
- [Sistemas detectados](descubrimientos.md): sistemas propuestos por los conectores. No hay enlace desde
  esta vista, solo desde el menú.
- Negocio: [Inventario de sistemas de IA](../negocio/inventario.md).
