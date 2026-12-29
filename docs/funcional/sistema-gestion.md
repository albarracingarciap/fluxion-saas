---
id: FUN-SGAI
titulo: Sistema de gestión (ISO 42001)
tipo: funcional
modulo: declaracion-aplicabilidad
audiencia: tecnica
version: 0.1
fuente:
  - apps/web/app/(app)/plantillas/sgai-iso42001/page.tsx
  - apps/web/app/(app)/plantillas/sgai-iso42001/sgai-client.tsx
  - apps/web/app/(app)/plantillas/sgai-iso42001/clausula.tsx
  - apps/web/app/(app)/plantillas/sgai-iso42001/actions.ts
  - apps/web/lib/iso/journey.ts
  - apps/web/lib/iso/journey-server.ts
  - apps/web/lib/iso/management-system.ts
  - apps/web/lib/iso/management-system-server.ts
  - apps/web/lib/iso/management-review.ts
  - apps/web/lib/soa/permissions.ts
---

# Sistema de gestión (ISO 42001)

Recorrido en seis pasos para construir el [SGAI](../glosario.md#sgai-sistema-de-gestión-de-la-ia) de la
organización según ISO/IEC 42001. Indica en qué paso está, qué falta y dónde se completa.

## Propósito

Reunir en un solo sitio lo que ISO/IEC 42001 pide a la organización, más allá de cada sistema de IA. Recoge los
requisitos que sigue la aplicación, no todos los de la norma: completarlo no equivale a una certificación, y la propia
vista lo dice.

## Acceso y permisos

- **Ruta:** `/plantillas/sgai-iso42001`. `?paso=` abre un paso (`alcance`, `politica`, `declaracion`, `clausulas`,
  `auditoria`, `revision`) y `?clausula=` despliega una cláusula de ese paso.
- **Navegación:** **ISO 42001 › Sistema de gestión**; también desde [Inicio](dashboard.md),
  [Mi trabajo](tareas.md) y la [Declaración de Aplicabilidad](declaracion-aplicabilidad.md).
- **Disponibilidad:** Core.

| Rol | Ver | Acciones permitidas |
|---|---|---|
| Todos los roles | Sí | Consultar los seis pasos |
| Administrador, Responsable del SGAI, Analista de cumplimiento | Ídem | Guardar el alcance y las cláusulas; aceptar propuestas |
| CAIO, DPO | Ídem | Guardar el alcance |
| Administrador, Responsable del SGAI, CAIO | Ídem | Convocar la revisión por la dirección, en [Organización](organizacion.md) |

## Campos

### Recorrido

El paso actual es el primero sin completar. Los demás se pueden adelantar. No se guarda: se calcula al abrir la vista
(`lib/iso/journey.ts`).

| Paso | Se completa cuando |
|---|---|
| **1. Alcance** (§4.3) | El alcance está descrito y hay al menos un sistema dentro |
| **2. Política y roles** | §5.2 y §5.3 están en «Resuelta» |
| **3. Declaración de Aplicabilidad** | Está aprobada en los Flujos de aprobación |
| **4. Cláusulas 6 a 10** | §6.1.4, §6.2, §7.1, §7.2, §8.1, §8.2, §9.1 y §10.2 están en «Resuelta» |
| **5. Auditoría interna** | §9.2 está en «Resuelta» |
| **6. Revisión por la dirección** | §9.3 está en «Resuelta» |

Los controles excluidos sin justificar se muestran en el paso 3 como «no bloquea».

**Hay algo vencido** avisa en cualquier paso, sin hacer retroceder el recorrido, de:
- más de 12 meses desde la última revisión por la dirección;
- la fecha de próxima revisión de la Declaración aprobada, si ha pasado;
- la fecha límite de una cláusula sin resolver, si ha pasado.

### Alcance

| Campo | Tipo | Obligatorio | Descripción y valores | Origen (`tabla.columna`) |
|---|---|---|---|---|
| **Descripción del alcance** | texto | Para completar el paso | Actividades, áreas y sedes incluidas y excluidas | `organization_soa_metadata.scope` |
| **Etiquetas de los sistemas incluidos** | selección múltiple | No | Entran los sistemas con alguna de ellas. Sin ninguna, entran todos | `organization_soa_metadata.scope_system_tags` |
| **Sistemas dentro del alcance** | lectura | — | Sistemas no retirados que cumplen lo anterior; cambia al marcar etiquetas | `ai_systems.tags` |

Es el mismo dato que la cabecera de la Declaración de Aplicabilidad.

### Cláusulas

| Campo | Tipo | Obligatorio | Descripción y valores | Origen (`organization_obligations.`) |
|---|---|---|---|---|
| **Estado** | selección | Sí | Pendiente · En curso · Resuelta | `status` |
| **Responsable** | selección | No | Miembros activos | `owner_user_id` |
| **Fecha límite** | fecha | No | — | `due_date` |
| **Notas de trabajo** | texto | No | — | `notes` |
| **Cómo se cumple** | texto | Para resolverla | — | `resolution_notes` |
| **Evidencias** | selección múltiple | No | De la [Biblioteca de evidencias](evidencias.md). Indica los tipos que pide el catálogo | `organization_obligation_evidences` |

Una cláusula sin guardar se muestra como Pendiente; su fila se crea al guardarla. §5.2 y §5.3 no están en el catálogo
de obligaciones: su texto está en `lib/iso/management-system.ts`.

**Propuestas de «Resuelta».** No completan nada por sí solas: las acepta una persona.

| Cláusula | Se propone cuando |
|---|---|
| §5.2 | El control A.2.2 (Política de IA) está implantado en la Declaración |
| §5.3 | Hay al menos un miembro activo con el rol Responsable del SGAI |
| §6.1.4 | Todos los sistemas del alcance tienen la AISIA aprobada |
| §7.2 | Todos los miembros activos tienen alfabetización en IA válida |
| §8.2 | Todos los sistemas del alcance tienen aprobada la evaluación de riesgos |
| §9.3 | Hay una revisión por la dirección celebrada en los últimos 12 meses |
| Las demás del catálogo | Tienen evidencias válidas de todos los tipos obligatorios |

El paso 4 muestra además los tres recuentos en que se basan §8.2, §6.1.4 y §7.2.

### Revisión por la dirección

Fecha de la última y de la próxima, y las cinco sesiones más recientes con enlace a cada una
(`committee_sessions`, `session_type = 'management_review'`).

## Acciones

| Acción | Quién | Qué hace | Efectos |
|---|---|---|---|
| **Continuar** | Todos | Lleva a lo primero que falta | — |
| **Guardar alcance** | Administrador, Responsable del SGAI, CAIO, DPO, Analista de cumplimiento | Guarda la descripción y las etiquetas | Auditoría (`org.sgai_scope_updated`). Cambia los sistemas en alcance de la Declaración |
| **Abrir la Declaración** / **Empezar la Declaración** | Todos | Abre la [Declaración de Aplicabilidad](declaracion-aplicabilidad.md) | — |
| **Guardar** (cláusula) | Administrador, Responsable del SGAI, Analista de cumplimiento | Guarda la cláusula y sus evidencias | Auditoría (`org.sgai_obligation_updated`) |
| **Aceptar propuesta** | Ídem | Resuelve la cláusula con el motivo propuesto | Ídem |
| **Convocar una sesión** / **Constituir el comité** | Administrador, Responsable del SGAI, CAIO | Abre los comités de [Organización](organizacion.md) | Al cerrar la sesión, su acta se vincula a §9.3 |

### Quién actúa

Inicio y Mi trabajo muestran los pasos a quien le tocan. Orienta; no cambia permisos.

| Lo que falta | Quién |
|---|---|
| La aprobación de la Declaración | Quien decide el paso actual del flujo |
| Una cláusula con responsable | Su responsable, si su rol le permite completarla |
| Lo demás | Responsable del SGAI. Si no hay, Analista de cumplimiento o Administrador; para la revisión por la dirección, Administrador |

Solo aparecen si la organización sigue ISO/IEC 42001: la tiene entre sus
[marcos aplicables](../glosario.md#marco-aplicable), ha constituido el comité Revisión por la Dirección o ya ha
empezado la Declaración o alguna cláusula.

## Validaciones

- **Resolver sin explicar cómo se cumple:** «Explica cómo se cumple para marcarla como resuelta.»
- **Cambiar el alcance con la Declaración en revisión o aprobada:** «La Declaración no está en borrador: inicia una
  nueva revisión para modificarla.»
- **Cambiar el alcance sin un rol autorizado:** «No tienes permisos para modificar la Declaración de Aplicabilidad.»

## Estados

De cada cláusula. Los cambia quien puede editarlas; no se excluyen.

```mermaid
stateDiagram-v2
  [*] --> Pendiente
  Pendiente --> EnCurso: Guardar
  Pendiente --> Resuelta: Guardar o Aceptar propuesta
  EnCurso --> Resuelta: Guardar o Aceptar propuesta
  EnCurso --> Pendiente: Guardar
  Resuelta --> EnCurso: Guardar
  Resuelta --> Pendiente: Guardar
  EnCurso: En curso
```

El recorrido muestra «Paso n de 6», «Recorrido completo» o «Recorrido completo, con algo vencido».

## Vistas relacionadas

- [Declaración de Aplicabilidad ISO 42001](declaracion-aplicabilidad.md): paso 3; comparte el alcance.
- [Organización](organizacion.md): comités y sesiones de revisión por la dirección.
- [Inicio](dashboard.md) y [Mi trabajo](tareas.md): muestran el paso actual y a quién le toca.
- Negocio: [Declaración de Aplicabilidad ISO 42001](../negocio/declaracion-aplicabilidad.md).
