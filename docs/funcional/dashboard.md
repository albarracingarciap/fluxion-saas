---
id: FUN-DASHBOARD
titulo: Inicio (Dashboard)
tipo: funcional
modulo: transversal
audiencia: tecnica
version: 0.2
fuente:
  - apps/web/app/(app)/dashboard/page.tsx
  - apps/web/app/(app)/dashboard/OnboardingGuide.tsx
  - apps/web/app/(app)/dashboard/home-sections.tsx
  - apps/web/lib/dashboard/data.ts
  - apps/web/lib/dashboard/home.ts
  - apps/web/lib/dashboard/deadlines.ts
  - apps/web/lib/evaluation-status/home.ts
  - apps/web/lib/evaluation-status/stages.ts
  - apps/web/lib/iso/journey.ts
  - apps/web/lib/obligations/summary.ts
  - apps/web/lib/gaps/data.ts
  - apps/web/lib/treatment-plans/data.ts
  - apps/web/lib/causal-graph/chains.ts
---

# Inicio (Dashboard)

Página de entrada: lo que depende de quien la abre, en qué paso está cada sistema, qué vence y, debajo,
los indicadores de la organización. Si la organización todavía no tiene sistemas, muestra en su lugar una
guía de primeros pasos.

## Propósito

Decir a cada persona qué tiene que hacer a continuación y dar una visión del estado de gobierno de la IA
de la organización. Es de solo lectura: todas sus acciones son enlaces a otras vistas.

## Acceso y permisos

- **Ruta:** `/dashboard`
- **Navegación:** **Inicio**. También es el destino tras el inicio de sesión y el
  onboarding.
- **Disponibilidad:** Core.

| Rol | Ver | Acciones permitidas |
|---|---|---|
| Todos los roles | Sí. Lo que depende de cada persona cambia; lo demás es igual para todos | Navegar a las vistas enlazadas |

Requiere sesión y onboarding completado: sin sesión redirige a `/login`, y sin onboarding, a
`/onboarding`.

## Campos

La vista tiene dos variantes.

### Variante sin sistemas

Cuando la organización no tiene ningún sistema en `ai_systems`:

| Bloque | Contenido |
|---|---|
| **Guía de despliegue** | Cuatro pestañas: Inventario, Cumplimiento, Riesgos y Gobernanza. Se abre la del foco guardado en `organizations.settings.first_focus`, marcada «Tu foco»; desde B18c el onboarding ya no lo pide y, sin él, se abre Inventario. Cada pestaña muestra tres pasos y un botón: **Registrar primer sistema** o, en Gobernanza, **Ir a mi organización** |
| **Dashboard listo** | Invita a registrar el primer sistema, con los botones **Crear primer sistema**, **Cuestionario preliminar** y **Ver inventario**, y explica lo que desbloquea |

### Variante con sistemas

De arriba abajo:

| Bloque | Contenido | Cálculo |
|---|---|---|
| Cabecera | Cuántas cosas dependen de quien mira, cuántos sistemas esperan a otras personas y sus tareas asignadas abiertas, con las vencidas. Botón **Nuevo sistema** | Sistemas cuyo pendiente le toca, el paso de ISO 42001 si le toca, más las aprobaciones que puede decidir y que no son ya el pendiente de un sistema. Las tareas se cuentan aparte (`tasks.assignee_id`); antes se completan las que ya tienen [hecho su paso](tareas.md#campos) |
| **Lo siguiente para ti** | Lo primero que depende de quien mira, el motivo y un botón que lleva a completarlo | De lo suyo, el sistema más rezagado: práctica prohibida, paso más bajo, mayor riesgo. Después, el paso de ISO 42001. Si solo tiene otras aprobaciones, lleva a [Aprobaciones](aprobaciones.md). No aparece si no hay nada |
| **Dónde está cada sistema** | Por sistema: nivel de riesgo, **Paso actual**, **Qué falta** (con lo vencido en rojo), **Quién actúa** y **Continuar** o **Abrir**. Arriba, «N de M vigentes» | [Paso del recorrido](flujo-completo-evaluacion.md#qué-significa-sistema-totalmente-evaluado). Lo propio va primero. Hasta diez filas y un enlace a todos. No salen los retirados; M tampoco cuenta los que quedan fuera del ámbito |
| **ISO 42001, en la organización** | Paso actual del recorrido, qué falta, lo vencido, quién actúa y **Continuar** o **Abrir** | [Recorrido del sistema de gestión](sistema-gestion.md#recorrido). Solo si la organización [sigue ISO/IEC 42001](sistema-gestion.md#quién-actúa). Si le toca a quien mira, cuenta entre lo que depende de esa persona |
| **Lo que vence** | Lo vencido y lo que vence en 30 días, con enlace; hasta seis líneas | Evidencias válidas o caducadas, revisión de la evaluación, plazo del plan, mitigaciones abiertas, revisión de riesgos aceptados o diferidos, notificación de incidentes graves y requerimientos de autoridades. Se agrupa lo del mismo tipo, sistema y día. Si falla una consulta, lo avisa |

#### Quién actúa

Orienta; no cambia permisos (`lib/evaluation-status/home.ts`).

| Lo que falta | Quién |
|---|---|
| Una aprobación abierta del plan o de un documento | Quien decide el paso actual. «Tú» si `approval_can_decide` lo permite |
| Cerrar mitigaciones | El responsable de cada una; las que no tienen, quien prepara el plan |
| Terminar una evaluación en borrador | Quien la empezó |
| Empezar la evaluación, preparar el plan, atender revisiones o reevaluaciones | Analista de riesgos o Responsable del sistema |
| Clasificar, retirar o rediseñar, designar la supervisión humana, renovar evidencias, verificaciones de uso y demás documentos | Responsable del sistema |
| Resolver una reclasificación | Responsable del SGAI o Analista de cumplimiento |
| Aceptar, excluir o resolver obligaciones | Responsable del sistema o Analista de cumplimiento |
| AISIA y FRIA | Analista de riesgos |

El Responsable del sistema es la persona designada en la ficha; si no hay, cualquiera con ese rol. Si un
rol lo tiene una sola persona, se muestra su nombre. Si nadie tiene el rol, actúa uno de respaldo
(normalmente, Responsable del SGAI o Administrador). Preparar el plan no tiene respaldo, porque la acción
solo admite sus dos roles: en ese caso se lee «Sin asignar».

El reparto de ISO 42001 está en [Sistema de gestión](sistema-gestion.md#quién-actúa).

#### Indicadores

| Bloque | Contenido | Cálculo |
|---|---|---|
| **Compliance global** | Porcentaje medio de cumplimiento AI Act y media ISO 42001 | Media de los sistemas no retirados con obligaciones exigibles. Por sistema, el mismo cálculo que su ficha: [obligaciones](../glosario.md#obligación) resueltas sobre las no excluidas (`lib/obligations/summary.ts`). «—» si no hay ninguna exigible |
| **Gaps críticos** | Brechas activas de severidad crítica | La misma cifra que [Gaps](brechas.md) (`buildGapsData`). «—» si no se pueden cargar |
| **Sistemas IA** | Número de sistemas, cuántos en producción y cuántos de alto riesgo | Alto riesgo incluye «Práctica prohibida» y no cuenta los retirados, como el inventario |
| **Evidencias OK** | [Evidencias](../glosario.md#evidencia) válidas y pendientes de revisión | `system_evidences.status` |
| **Declaración de Aplicabilidad** | Estado del documento, % de cumplimiento, controles implantados, en progreso (en curso o planificados) y sin iniciar, aplicables y versión. Botón **Ver SoA** | Solo si existe la [Declaración de Aplicabilidad](../glosario.md#declaración-de-aplicabilidad-iso-42001) |
| **Gobierno documental** | Total, válidas, pendientes, que caducan en 30 días o menos, sin responsable y cobertura válida. Enlace **Ver biblioteca** | — |
| **Planes de tratamiento** | Activos con su desglose (en borrador, en aprobación, aprobados o en ejecución), acciones vencidas, objetivo no alcanzado (mitigaciones cerradas sin llegar a la severidad objetivo), mediana de cierre, revisiones y progreso medio. Enlaces **Ver todos** y revisiones | Solo si hay planes no sustituidos. Slippage: mitigaciones completadas sin severidad residual alcanzada o por encima del objetivo |
| **Estado de compliance** | Porcentaje AI Act y cuatro pilares: documentación técnica, supervisión humana, transparencia y gobernanza y riesgos. También la madurez ISO 42001 | Cada obligación se asigna a un pilar por palabras de su título |
| **Cumplimiento por sistema** | Seis sistemas con más por atender: estado, nivel de riesgo, % de cumplimiento, brechas y evidencias pendientes | Orden: brechas críticas, alto riesgo, menor cumplimiento, producción |
| **Top 5 subcategorías con mayor nivel de riesgo** | Subcategorías de [modos de fallo](../glosario.md#modo-de-fallo) con mayor puntuación agregada | Modos priorizados de todos los sistemas |
| **Top 5 modos de fallo más críticos** | Modos con mayor puntuación y número de sistemas afectados | Ídem |
| **Cadenas causales activas** | Cadenas de 3 a 5 eslabones del [grafo causal](../glosario.md#grafo-causal) activas en algún sistema | Solo si hay alguna |

## Acciones

| Acción | Quién | Qué hace | Efectos |
|---|---|---|---|
| Enlaces de bloques y filas | Todos | Navegan a [Inventario](inventario.md), [Alta de sistema](inventario-alta.md), [Ficha del sistema](ficha-sistema.md), [Cuestionario preliminar](cuestionario-preliminar.md), [Biblioteca de evidencias](evidencias.md), [Planes de tratamiento](planes-de-tratamiento.md), [Revisiones pendientes](revisiones-pendientes.md), [Declaración de Aplicabilidad](declaracion-aplicabilidad.md) u [Organización](organizacion.md) | Ninguno: la vista no escribe datos |
| Pestañas de la guía | Todos | Cambian la pestaña visible | No cambian el foco guardado |

> TODO: confirmar varios comportamientos que parecen no intencionados:
> - **Revisar evidencias pendientes** lleva al inventario y no a la biblioteca de evidencias, y
>   **Abrir plan** lleva al FMEA.
> - El aviso de revisiones del menú y la tarjeta de planes cuentan las vencidas con criterios distintos
>   (fecha igual o anterior a hoy frente a anterior a hoy).

## Validaciones

No aplica: la vista no tiene formularios.

## Estados

No aplica.

## Vistas relacionadas

- [Onboarding](onboarding.md): configuración inicial de la organización.
- [Navegación](navegacion.md): menú y avisos comunes.
- Las vistas enlazadas en **Acciones**.
- Negocio: [Visión general](../negocio/vision-general.md).
