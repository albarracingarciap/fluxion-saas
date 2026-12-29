---
id: FUN-DASHBOARD
titulo: Dashboard
tipo: funcional
modulo: transversal
audiencia: tecnica
version: 0.1
fuente:
  - apps/web/app/(app)/dashboard/page.tsx
  - apps/web/app/(app)/dashboard/OnboardingGuide.tsx
  - apps/web/lib/dashboard/data.ts
  - apps/web/lib/obligations/summary.ts
  - apps/web/lib/gaps/data.ts
  - apps/web/lib/treatment-plans/data.ts
  - apps/web/lib/causal-graph/chains.ts
---

# Dashboard

Panel principal de la organización: indicadores de cumplimiento, estado documental, planes de
tratamiento, riesgos priorizados y siguiente paso recomendado. Si la organización todavía no tiene
sistemas, muestra en su lugar una guía de primeros pasos.

## Propósito

Dar una visión ejecutiva del estado de gobierno de la IA de la organización y orientar sobre qué hacer
a continuación. Es de solo lectura: todas sus acciones son enlaces a otras vistas.

## Acceso y permisos

- **Ruta:** `/dashboard`
- **Navegación:** **Principal › Dashboard**. También es el destino tras el inicio de sesión y el
  onboarding.
- **Disponibilidad:** Core.

| Rol | Ver | Acciones permitidas |
|---|---|---|
| Todos los roles | Sí, el mismo contenido | Navegar a las vistas enlazadas |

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

| Bloque | Contenido | Cálculo |
|---|---|---|
| **Resumen operativo** | Nombre de la organización y accesos **Inventario**, **Cuestionario** y **+ Sistema** | — |
| **Compliance global** | Porcentaje medio de cumplimiento AI Act y media ISO 42001 | Media de los sistemas no retirados con obligaciones exigibles. Por sistema, el mismo cálculo que su ficha: [obligaciones](../glosario.md#obligación) resueltas sobre las no excluidas (`lib/obligations/summary.ts`). «—» si no hay ninguna exigible |
| **Gaps críticos** | Brechas activas de severidad crítica | La misma cifra que [Gaps](brechas.md) (`buildGapsData`). «—» si no se pueden cargar |
| **Sistemas IA** | Número de sistemas, cuántos en producción y cuántos de alto riesgo | Alto riesgo incluye «Práctica prohibida» y no cuenta los retirados, como el inventario |
| **Evidencias OK** | [Evidencias](../glosario.md#evidencia) válidas y pendientes de revisión | `system_evidences.status` |
| **Declaración de Aplicabilidad** | Estado del documento, % de cumplimiento, controles implantados, en progreso (en curso o planificados) y sin iniciar, aplicables y versión. Botón **Ver SoA** | Solo si existe la [Declaración de Aplicabilidad](../glosario.md#declaración-de-aplicabilidad-iso-42001) |
| **Gobierno documental** | Total, válidas, pendientes, que caducan en 30 días o menos, sin responsable y cobertura válida. Enlace **Ver biblioteca** | — |
| **Planes de tratamiento** | Activos con su desglose (en borrador, en aprobación, aprobados o en ejecución), acciones vencidas, tasa de slippage, mediana de cierre, revisiones y progreso medio. Enlaces **Ver todos** y revisiones | Solo si hay planes no sustituidos. Slippage: mitigaciones completadas sin severidad residual alcanzada o por encima del objetivo |
| **Estado de compliance** | Porcentaje AI Act y cuatro pilares: documentación técnica, supervisión humana, transparencia y gobernanza y riesgos. También la madurez ISO 42001 | Cada obligación se asigna a un pilar por palabras de su título |
| **Sistemas por estado** | Seis sistemas más rezagados con estado, nivel de riesgo, fase del flujo, % de cumplimiento, brechas y evidencias pendientes | Orden: brechas críticas, alto riesgo, menor cumplimiento, producción |
| **Top 5 subcategorías con mayor nivel de riesgo** | Subcategorías de [modos de fallo](../glosario.md#modo-de-fallo) con mayor puntuación agregada | Modos priorizados de todos los sistemas |
| **Top 5 modos de fallo más críticos** | Modos con mayor puntuación y número de sistemas afectados | Ídem |
| **Cadenas causales activas** | Cadenas de 3 a 5 eslabones del [grafo causal](../glosario.md#grafo-causal) activas en algún sistema | Solo si hay alguna |
| **Últimos sistemas registrados** | Los cinco más recientes | — |
| **Siguiente paso recomendado** | Una recomendación con su botón | Desde B18a, el primer punto que le falta al sistema más rezagado para su siguiente [etapa de evaluación](flujo-completo-evaluacion.md#qué-significa-sistema-totalmente-evaluado) o para seguir vigente («Falta: …»). Va primero una práctica prohibida; a igual etapa, el de mayor riesgo; no cuentan los sistemas retirados. Sin sistemas, **Registrar primer sistema**; si no falta nada, **Todos los sistemas tratados y vigentes**. Es el mismo cálculo que en [Evaluaciones](evaluaciones.md) |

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
