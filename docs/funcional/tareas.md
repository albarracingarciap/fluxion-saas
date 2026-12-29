---
id: FUN-TAREAS
titulo: Mi trabajo (Tareas)
tipo: funcional
modulo: tareas
audiencia: tecnica
version: 0.2
fuente:
  - apps/web/app/(app)/tareas/page.tsx
  - apps/web/app/(app)/tareas/actions.ts
  - apps/web/components/tasks/TasksView.tsx
  - apps/web/components/tasks/WorkHeader.tsx
  - apps/web/components/tasks/WorkSections.tsx
  - apps/web/components/tasks/TaskDetailPanel.tsx
  - apps/web/components/tasks/CreateTaskModal.tsx
  - apps/web/components/tasks/TaskComments.tsx
  - apps/web/components/tasks/TaskAttachments.tsx
  - apps/web/components/tasks/TaskChecklist.tsx
  - apps/web/components/tasks/TaskActivity.tsx
  - apps/web/lib/tasks/data.ts
  - apps/web/lib/tasks/types.ts
  - apps/web/lib/tasks/origin.ts
  - apps/web/lib/tasks/origin-server.ts
  - apps/web/lib/tasks/screen.ts
  - apps/web/lib/tasks/work.ts
  - supabase/migrations/00000000000001_schema.sql
  - apps/web/lib/ai-act/cease-use-server.ts
---

# Mi trabajo (Tareas)

Lo que tiene que hacer quien la abre: pasos de sus sistemas, aprobaciones y [tareas](../glosario.md#tarea), y lo
que ha pedido a otras personas. Incluye la ficha de cada tarea: comentarios, adjuntos, lista de comprobación y
actividad.

## Propósito

Reunir en un sitio el trabajo pendiente y llevar a donde se completa. Las tareas se ven de tres formas:
**Lista** (esta vista), **Tablero** ([Kanban](kanban.md)) y **Calendario** ([Calendario](tareas-calendario.md)).

## Acceso y permisos

- **Ruta:** `/tareas`. `?ver=equipo` muestra las del equipo; `?task=<id>` abre la ficha de una tarea.
- **Menú:** **Mi trabajo › Tareas**.
- **Disponibilidad:** Core.

| Rol | Ver | Acciones permitidas |
|---|---|---|
| Administrador, Responsable del SGAI, CAIO | Todas las tareas de la organización | Crear, editar y eliminar |
| DPO, Responsable del sistema, Analista de riesgos, Analista de cumplimiento | Ídem | Crear y editar |
| Directivo, Auditor, Lector | Ídem | Ninguna |

La vista muestra todos los botones a todos los roles. Si un rol no tiene permiso, el cambio no se guarda
y la vista no avisa.

> **Pendiente de definir.** Qué roles pueden comentar, adjuntar y marcar la lista de comprobación.

## Campos

**Cabecera**, común a las tres vistas:
- **Vista:** Lista, Tablero o Calendario;
- **De quién:** **Mías** (de partida) o **Del equipo**. Se mantiene al cambiar de vista;
- **Más:** [Métricas](tareas-metricas.md), [Tareas recurrentes](tareas-recurrentes.md) y
  [Plantillas](tareas-plantillas.md);
- **Nueva tarea**.

**Grupos de la lista**, cada uno con su cuenta:

| Grupo | Cuándo | Contenido |
|---|---|---|
| **Pasos pendientes** | Si hay alguno | Lo que quien mira puede hacer ya en el recorrido de cada sistema y en el de [ISO 42001](sistema-gestion.md), con el mismo reparto que [Inicio](dashboard.md#quién-actúa). No son tareas guardadas. Un paso que ya tiene su tarea no se repite |
| **Aprobaciones** | Siempre | Las que puede decidir. **Revisar** lleva a [Aprobaciones](aprobaciones.md) |
| **Tareas** | Siempre | La tabla de tareas, con sus filtros. La cuenta es de las abiertas |
| **Has pedido a otras personas** | Con **Mías** | Tareas abiertas que ha creado y tiene otra persona, y aprobaciones que ha solicitado y debe decidir otra persona |
| **De otras personas** | Con **Del equipo** | Pasos de los sistemas y de ISO 42001 que dependen de otras personas, con quién actúa |

**Filtros de la tabla:**
- **Buscar tarea...**, en el título, y **Estado**. De partida, solo las abiertas;
- en **Filtros**: prioridad, origen, asignado (solo con **Del equipo**), etiquetas (la tarea debe tenerlas todas),
  **Vencimiento desde** y **Vencimiento hasta**.

**Vistas guardadas:** **Vistas › Guardar filtros actuales…**, con nombre y visibilidad **Solo yo** o
**Toda la org**.

**Tabla**, ordenada por fecha límite (las que no tienen, al final) y después por creación:

| Columna | Descripción y valores | Origen (`fluxion.tasks.`) |
|---|---|---|
| **Tarea** | Título, descripción abreviada y hasta tres etiquetas | `title`, `description`, `tags` |
| **Sistema y paso** | Sistema de IA y paso del que sale la tarea | `system_id`, `source_type` |
| **Asignado** | Persona responsable | `assignee_id` (`profiles.id`) |
| **Prioridad** | Baja · Media · Alta · Crítica | `priority` |
| **Estado** | Pendiente · En progreso · Bloqueada · En revisión · Completada · Cancelada. Se puede cambiar en la propia fila | `status` |
| **Vencimiento** | En rojo si está vencida | `due_date` |
| (botón) | **Continuar** lleva al paso del que sale la tarea. **Abrir**, en las manuales y las cerradas, abre la ficha | — |

Sin tareas: «No tienes tareas.» o «El equipo no tiene tareas abiertas.». Sin resultados: «No hay tareas con estos
filtros.».

**Orígenes** (`source_type`):

| Origen | Cuándo se crea |
|---|---|
| Manual | Desde esta vista, una plantilla o una tarea recurrente |
| Análisis de gaps | Desde una [brecha](../glosario.md#brecha), en [Brechas](brechas.md) |
| Grupo de gaps | Una tarea que cubre varias brechas |
| Modo FMEA | Al delegar un modo de fallo en la [Evaluación FMEA](fmea-evaluacion.md) |
| Señal de supervisión | Al recibir una [señal de riesgo](../glosario.md#señal-de-riesgo) crítica |
| Incidente de IA | Acción correctiva en el [Detalle de incidente](incidente-detalle.md). Desde B25d, el enlace de origen del detalle de la tarea lleva al incidente |
| Reevaluación del sistema | Tarea «Reevaluar sistema · {nombre}» de un [disparador de reevaluación](flujo-completo-evaluacion.md#disparadores-de-reevaluación) (B21a); una abierta por sistema; se completa sola al cerrarse sus disparadores. El enlace de origen lleva a la ficha |
| Informe anual (Art. 26.10) | Tarea anual del informe de uso de la identificación biométrica remota en diferido (B21c), una por sistema y año. El enlace de origen lleva a la ficha |
| Cese del uso (Art. 5) | Tarea «Cesar el uso · {sistema}», prioridad crítica, de un sistema clasificado como práctica prohibida que no está Retirado (B27). Se completa sola al pasar a Retirado o si deja de ser prohibido. El enlace de origen lleva a la ficha |
| Requerimiento de la autoridad | Tarea «Responder al requerimiento…» o tarea añadida en el detalle del requerimiento ([Incidentes › Requerimientos](incidentes.md#pestaña-requerimientos), B25d). El enlace de origen lleva al requerimiento |
| Plan de tratamiento | Acción del [plan de tratamiento](plan-de-tratamiento.md) |
| Evaluación de riesgos | — |

> TODO: confirmar un origen.
> - **Evaluación de riesgos:** nada crea tareas con este origen.

**Cuándo se completa sola una tarea.** Al constar que su paso está hecho (`lib/tasks/origin.ts`):

| Origen | Se completa sola |
|---|---|
| Plan de tratamiento | Al cerrar la acción |
| Modo FMEA | Al evaluar el modo después de creada la tarea. Posponerlo no la cierra |
| Análisis de gaps | Al resolver o excluir el gap: obligación resuelta, modo con su tratamiento, mitigación cerrada, control implantado o externalizado, o evidencia válida a la que le quedan más de 30 días |
| Grupo de gaps | Cuando lo están todos los gaps que cubre |
| Requerimiento de la autoridad | «Responder al requerimiento…», al marcarlo respondido o cerrado. Las añadidas a mano, no |
| Evaluación de riesgos | Al aprobarse la evaluación |
| Reevaluación, cese del uso, verificaciones y revisión por la dirección | Al completar su paso, como hasta ahora |
| Manual, señal, incidente, informe anual y acuerdo de comité | No: las completa la persona |

- Se comprueba al abrir Mi trabajo o Inicio y una vez al día (`reevaluation-triggers`). Queda en la actividad como
  «Completada sola: el paso del que sale ya está hecho».
- **Reapertura.** Si la tarea de un gap o de un grupo se completó sola y el gap vuelve (una evidencia que caduca otra
  vez, una exclusión que vence), se reabre la misma tarea como **Pendiente**, con su responsable y su fecha. Queda en la
  actividad como «Reabierta sola: el gap vuelve a estar abierto». Se comprueba en los mismos momentos.
- Si la completó una persona, no se reabre sola: se hace desde [Brechas](brechas.md), con **Reabrir tarea**.
- Si el origen no se encuentra, la tarea no cambia.
- Reabrir una tarea cuyo paso sigue hecho la vuelve a completar.

**Ficha de la tarea** (se abre al pulsar una tarea):

| Bloque | Contenido |
|---|---|
| Datos | **Título**, **Estado**, **Prioridad**, **Asignado a**, **Fecha límite** («· Vencida»), **Descripción** y **Etiquetas**, editables. **Sistema IA**, solo lectura. **Origen**, con el enlace **Ir al paso: …** y cuándo se completa sola. **Creada** y **Completada** |
| **Gaps cubiertos (N)** | En las tareas de grupo de brechas, las brechas que cubre |
| **Seguidores (N)** | **Seguir** / **Dejar de seguir** |
| **Checklist** | Ítems con progreso «hechos/total (%)». Doble clic para editar |
| **Comentarios** | Con menciones (@), editables y eliminables por su autor |
| **Actividad** | Creación y cambios de estado, prioridad, asignado, fecha y título |
| **Adjuntos** | PDF, imágenes, Office, TXT y CSV, hasta 25 MB. **Descargar**; eliminar, solo quien lo subió |

> TODO: confirmar varios datos de la ficha.
> - **Origen de las señales:** el enlace lleva a la ficha del sistema; no hay una vista de la señal.
> - **Cambio de asignado:** en la actividad aparece sin traducir («assignee id changed»).
> - **Cambios que no se registran:** los de descripción, etiquetas, lista de comprobación y adjuntos
>   borrados.
> - **Ítems «requerido» de las plantillas:** no se conservan ni impiden completar la tarea.
> - **Adjuntos eliminados:** el fichero no se borra del almacenamiento.

## Acciones

| Acción | Quién | Qué hace | Efectos |
|---|---|---|---|
| **Nueva tarea** | Con permiso | Abre **Crear tarea**: en blanco o desde plantilla | Ver abajo |
| Cambiar el estado en la fila | Con permiso | `updateTaskStatusAction` | Igual que **Guardar cambios** |
| **Guardar cambios** (ficha) | Con permiso | `updateTaskAction` | Registra la actividad. Avisa a los seguidores del cambio de estado y al nuevo asignado. Al completar, envía `task.completed` a las [integraciones salientes](../glosario.md#integración-saliente-webhook) |
| Eliminar (papelera o ficha) | Con permiso | Elimina la tarea. Solo tareas manuales. En la tabla no pide confirmación; en la ficha pide «¿Eliminar?» | — |
| Selección múltiple | Con permiso | **Cambiar estado…** o **Eliminar** (sin confirmación) | Sin actividad, avisos ni integraciones |
| **CSV** | Todos | Exporta las tareas filtradas | — |
| **Comentar** / **Adjuntar** | Todos | Añade un comentario o un fichero | Avisa a los mencionados y a los seguidores |
| **Continuar** (fila) | Todos | Lleva al paso del que sale la tarea | — |

**Crear tarea:**

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| **Título** | texto | Sí | Hasta 300 caracteres |
| **Descripción** | texto largo | No | Oculto si se usa plantilla |
| **Prioridad** | selección | No | Media por defecto; con plantilla, la de la plantilla |
| **Sistema IA** | selección | No | «Sin sistema» por defecto |
| **Asignado a** | selección | No | «Sin asignar» por defecto |
| **Fecha límite** | fecha | No | Desde hoy |
| **Etiquetas** | etiquetas | No | En minúsculas. Con plantilla, las de la plantilla |

Al crear la tarea:
- quien la crea y la persona asignada quedan como seguidores;
- se registra en la actividad;
- la persona asignada recibe, con enlace a la tarea, el [aviso en la app](../glosario.md#aviso-en-la-app) «Nueva tarea asignada:
  {título}».

Las tareas que crean otros módulos no generan ni seguidores ni este aviso.

> TODO: confirmar varios comportamientos de las acciones.
> - **Eliminar varias:** se quitan de la lista también las no manuales, aunque no se borran.
> - **Errores al cambiar el estado:** se deshace el cambio sin avisar.

## Validaciones

| Situación | Mensaje |
|---|---|
| Título vacío | **Crear tarea** deshabilitado |
| Comentario vacío | «El comentario no puede estar vacío» |
| Ítem de la lista vacío | «La etiqueta no puede estar vacía» |
| Fichero de más de 25 MB | «El archivo supera el límite de 25 MB» |
| Tipo de fichero no admitido | «Tipo de archivo no permitido» |
| Plantilla inexistente | «Plantilla no encontrada» |
| Otros errores | «Error al crear la tarea», «Error al subir: …», «Error al registrar el adjunto» |

## Estados

```mermaid
stateDiagram-v2
  [*] --> Pendiente
  Pendiente --> En_progreso
  En_progreso --> Bloqueada
  Bloqueada --> En_progreso
  En_progreso --> En_revisión
  En_revisión --> Completada
  Pendiente --> Cancelada
  En_progreso --> Cancelada
```

La aplicación no restringe las transiciones: se puede pasar de cualquier estado a cualquier otro.

Al completar una tarea se guarda la fecha de cierre. Si la tarea nace de una acción del plan de
tratamiento, la acción pasa a completada. Al reabrir la tarea se borra la fecha de cierre.

## Vistas relacionadas

- [Inicio](dashboard.md), [Aprobaciones](aprobaciones.md), [Kanban](kanban.md), [Calendario de tareas](tareas-calendario.md), [Métricas de tareas](tareas-metricas.md),
  [Plantillas de tareas](tareas-plantillas.md), [Tareas recurrentes](tareas-recurrentes.md).
- [Brechas](brechas.md), [Detalle de incidente](incidente-detalle.md), [Evaluación FMEA](fmea-evaluacion.md).
- Negocio: [Tareas](../negocio/tareas.md).
