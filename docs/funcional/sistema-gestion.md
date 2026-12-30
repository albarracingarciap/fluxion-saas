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
  - apps/web/lib/iso/management-review-server.ts
  - apps/web/lib/soa/permissions.ts
---

# Sistema de gestión (ISO 42001)

Recorrido en seis pasos para construir el [SGAI](../glosario.md#sgai-sistema-de-gestión-de-la-ia) de la
organización según ISO/IEC 42001. Indica en qué paso está, qué falta y dónde se completa.

## Propósito

Reunir en un solo sitio lo que ISO/IEC 42001 pide a la organización, más allá de cada sistema de IA. Reúne las 27
cláusulas de los capítulos 4 a 10, también las que se trabajan en otra pantalla, con su enlace. Completarlo no equivale
a una certificación, y la propia vista lo dice.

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
| **1. Contexto y alcance** | El alcance está descrito, hay al menos un sistema dentro y §4.1 a §4.4 están en «Resuelta» |
| **2. Liderazgo y política** | §5.1, §5.2 y §5.3 están en «Resuelta» |
| **3. Declaración de Aplicabilidad** | Está aprobada en los Flujos de aprobación |
| **4. Cláusulas 6 a 10** | §6.1.1 a §6.1.4, §6.2, §6.3, §7.1 a §7.5, §8.1 a §8.4, §9.1, §10.1 y §10.2 están en «Resuelta». Se agrupan por capítulo |
| **5. Auditoría interna** | §9.2 está en «Resuelta» |
| **6. Revisión por la dirección** | §9.3 está en «Resuelta» |

Los controles excluidos sin justificar se muestran en el paso 3 como «no bloquea».

**Hay algo vencido** avisa en cualquier paso, sin hacer retroceder el recorrido, de:
- más de 12 meses desde la última revisión por la dirección;
- la fecha de próxima revisión de la Declaración aprobada, si ha pasado;
- la fecha límite de una cláusula sin resolver, si ha pasado.

### Todas las cláusulas

Al final de la vista, las 27 cláusulas por capítulo, con su estado, si tienen propuesta y cuántas están resueltas. Cada
una abre su ficha en el paso al que pertenece. **Ver todas las cláusulas** lleva hasta ellas desde la cabecera.

Hasta el 2026-12-30 se seguían 12. Mientras solo haya resueltas de esas 12, la vista explica por qué baja el avance. Lo
ya resuelto no cambia (C-03, D-1).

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
| **Se trabaja en** | enlaces | — | Pantallas en las que se hace el trabajo de la cláusula, si las hay | `lib/iso/management-system.ts` |
| **Evidencias** | selección múltiple | No | De la [Biblioteca de evidencias](evidencias.md). Indica los tipos que pide el catálogo | `organization_obligation_evidences` |

Una cláusula sin guardar se muestra como Pendiente; su fila se crea al guardarla. De las 27, 11 están en el catálogo
de obligaciones; el texto de las demás está en `lib/iso/management-system.ts`.

**Propuestas de «Resuelta».** No completan nada por sí solas: las acepta una persona.

| Cláusula | Se propone cuando |
|---|---|
| §4.3 | El alcance está descrito y hay algún sistema dentro |
| §5.2 | El control A.2.2 (Política de IA) está implantado en la Declaración, o hay vinculada una evidencia válida de tipo «Política de IA» |
| §5.3 | Hay al menos un miembro activo con el rol Responsable del SGAI |
| §6.1.2 | Todos los sistemas del alcance tienen aprobada la evaluación de riesgos |
| §6.1.3 | Todos los sistemas del alcance tienen el plan de tratamiento aprobado y la Declaración está aprobada |
| §6.1.4 | Todos los sistemas del alcance tienen la AISIA aprobada |
| §7.2 | Todos los miembros activos tienen alfabetización en IA válida |
| §8.2 | Todos los sistemas del alcance tienen aprobada la evaluación de riesgos |
| §8.3 | Todos los sistemas del alcance tienen el plan aprobado y sin mitigaciones abiertas |
| §8.4 | Todos los sistemas del alcance tienen la AISIA aprobada hace menos de 12 meses |
| §6.2 | Hay vinculada una evidencia válida de tipo «Objetivos de IA» |
| §9.2 | Hay vinculadas evidencias válidas de los tipos «Programa de auditoría interna» e «Informe de auditoría interna» |
| §9.3 | Hay una revisión por la dirección celebrada en los últimos 12 meses |
| Las demás del catálogo | Tienen evidencias válidas de todos los tipos obligatorios |

Las que no están en el catálogo ni en la tabla (§4.1, §4.2, §4.4, §5.1, §6.1.1, §6.3, §7.3 a §7.5 y §10.1) no tienen
propuesta: las resuelve una persona.

El paso 4 muestra además los cuatro recuentos en que se basan las propuestas: evaluación de riesgos, plan de tratamiento,
AISIA y alfabetización en IA.

### Revisión por la dirección

Fecha de la última y de la próxima, y las cinco sesiones más recientes con enlace a cada una
(`committee_sessions`, `session_type = 'management_review'`).

El orden del día de cada revisión incluye dos puntos sobre el compromiso de la dirección, antes de los resultados
(`MANAGEMENT_COMMITMENT_POINTS`):

| Punto | Datos que muestra | Cláusula |
|---|---|---|
| **Recursos del sistema de gestión (§7.1)** | Si hay Responsable del SGAI y el estado de §7.1 | §7.1 |
| **Comunicación de la importancia del sistema de gestión (§5.1)** | El estado de §5.2 y de §7.3 | §5.1 |

- **Tratado:** un punto cuenta como tratado si tiene notas o un acuerdo vinculado.
- **Al cerrar:** el acta se vincula a la cláusula de cada punto tratado. Si alguno queda sin tratar, la sesión avisa, pero
  se puede cerrar. El estado de la cláusula no cambia ni se propone.
- **Sesiones ya convocadas:** reciben los puntos con **Actualizar los datos**. Un punto quitado vuelve a aparecer al
  pulsarlo.

## Acciones

| Acción | Quién | Qué hace | Efectos |
|---|---|---|---|
| **Continuar** | Todos | Lleva a lo primero que falta | — |
| **Guardar alcance** | Administrador, Responsable del SGAI, CAIO, DPO, Analista de cumplimiento | Guarda la descripción y las etiquetas | Auditoría (`org.sgai_scope_updated`). Cambia los sistemas en alcance de la Declaración |
| **Abrir la Declaración** / **Empezar la Declaración** | Todos | Abre la [Declaración de Aplicabilidad](declaracion-aplicabilidad.md) | — |
| **Guardar** (cláusula) | Administrador, Responsable del SGAI, Analista de cumplimiento | Guarda la cláusula y sus evidencias | Auditoría (`org.sgai_obligation_updated`) |
| **Aceptar propuesta** | Ídem | Resuelve la cláusula con el motivo propuesto | Ídem |
| **Convocar una sesión** / **Constituir el comité** | Administrador, Responsable del SGAI, CAIO | Abre los comités de [Organización](organizacion.md) | Al cerrar la sesión, su acta se vincula a §9.3 y, si se trataron sus puntos, a §5.1 y §7.1 |

### Quién actúa

Inicio y Mi trabajo muestran los pasos a quien le tocan. Orienta; no cambia permisos.

| Lo que falta | Quién |
|---|---|
| La aprobación de la Declaración | Quien decide el paso actual del flujo |
| Una cláusula con responsable | Su responsable, si su rol le permite completarla |
| Lo demás | Responsable del SGAI. Si no hay, Analista de cumplimiento o Administrador; para la revisión por la dirección, Administrador |

En Mi trabajo, más de cuatro cláusulas del mismo paso y persona se resumen en una línea: «Completar 17 cláusulas».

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
