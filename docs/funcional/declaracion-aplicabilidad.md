---
id: FUN-SOA
titulo: Declaración de Aplicabilidad ISO 42001
tipo: funcional
modulo: declaracion-aplicabilidad
audiencia: tecnica
version: 0.1
fuente:
  - apps/web/app/(app)/plantillas/soa-iso42001/page.tsx
  - apps/web/app/(app)/plantillas/soa-iso42001/actions.ts
  - apps/web/app/(app)/plantillas/soa-iso42001/soa-client-view.tsx
  - apps/web/app/(app)/plantillas/soa-iso42001/header-actions.tsx
  - apps/web/app/(app)/plantillas/soa-iso42001/metadata-bar.tsx
  - apps/web/app/(app)/plantillas/soa-iso42001/metadata-modal.tsx
  - apps/web/app/(app)/plantillas/soa-iso42001/aisia-analysis-modal.tsx
  - apps/web/app/(app)/plantillas/soa-iso42001/history-modal.tsx
  - apps/web/app/(app)/plantillas/soa-iso42001/init-soa-button.tsx
  - apps/web/app/(app)/plantillas/soa-iso42001/soa-print-view.tsx
  - apps/web/lib/templates/data.ts
  - apps/web/lib/templates/iso42001-catalog.ts
  - apps/web/lib/soa/permissions.ts
  - apps/web/lib/soa/proposals.ts
  - apps/web/lib/soa/proposal-facts.ts
  - apps/web/lib/documents/org-policy.ts
  - apps/web/lib/approvals/open.ts
  - apps/web/lib/approvals/effects.ts
  - supabase/migrations/00000000000001_schema.sql
  - supabase/migrations/20261021110000_aprobaciones_resto_solo_circuito.sql
  - supabase/migrations/20261027200000_soa_correspondencia_anexo_a.sql
---

# Declaración de Aplicabilidad ISO 42001

Documento de la organización que recoge, para cada uno de los 38 controles del Anexo A de ISO/IEC 42001,
si aplica, su justificación y su estado de implantación. Incluye propuestas con IA, comprobación de
completitud, ciclo de revisión y aprobación, e impresión.

## Propósito

Elaborar y mantener la [Declaración de Aplicabilidad ISO 42001](../glosario.md#declaración-de-aplicabilidad-iso-42001)
de la organización y dejarla aprobada.

## Acceso y permisos

- **Ruta:** `/plantillas/soa-iso42001`
- **Navegación:**
  - **ISO 42001 › Declaración de Aplicabilidad**;
  - paso 3 del [recorrido del sistema de gestión](sistema-gestion.md), al que vuelve **Ver el recorrido**;
  - **Ver SoA** en el [Dashboard](dashboard.md) y en la pestaña ISO 42001 de la [Ficha del sistema](ficha-sistema.md).
- **Disponibilidad:** Core.

| Rol | Ver | Acciones permitidas |
|---|---|---|
| Todos los roles | Sí | Ver el historial, imprimir |
| Administrador, Responsable del SGAI, CAIO, DPO, Analista de cumplimiento | Ídem | En borrador: editar controles y cabecera, usar las propuestas con IA y enviar a revisión |
| Administrador, Responsable del SGAI, CAIO | Ídem | Iniciar una nueva revisión |
| Decisores de la política de aprobación de la Declaración | Ídem | Aprobar o rechazar, solo en [Aprobaciones](aprobaciones.md) |

El rol se toma del perfil de la sesión en la organización activa; cuentan todos los roles del miembro. El
servidor comprueba el rol y el estado en cada acción que escribe (`soaEditBlock`, `lib/soa/permissions.ts`), con
los mismos roles que la RLS (C-01).

La Declaración se aprueba **solo** en [Flujos de aprobación](../glosario.md#flujos-de-aprobación) (B11g):
esta vista no tiene botón de aprobar. Por defecto (DP-01) la decide la Revisión por la Dirección, con el
Directivo como respaldo. Al aprobarse, «Aprobado por» toma el nombre de quien decide y su rol
principal, y la fecha de aprobación, la de hoy.

## Campos

### Inicialización

Si la organización no tiene Declaración, la vista muestra «Inicializar Declaración de Aplicabilidad». El
botón **Crear Versión 0 del SoA** crea los 38 controles como no aplicables y no iniciados.

### Cabecera

| Campo | Tipo | Obligatorio | Descripción y valores | Origen (`tabla.columna`) |
|---|---|---|---|---|
| **Versión** | texto | Sí | Por defecto 1.0 | `organization_soa_metadata.version` |
| **Propietario** | texto | No | — | `owner_name` |
| **Última aprobación** (quién y rol) | solo lectura | — | La escribe el circuito al aprobar; «Sin aprobar todavía» si no hay | `approved_by`, `approved_by_role` |
| **Última aprobación** (fecha) | solo lectura | — | La escribe el circuito al aprobar | `approved_at` |
| **Próxima revisión** | fecha | No | Se resalta si faltan 30 días o menos | `next_review_date` |
| **Sistemas incluidos en el alcance** | etiquetas | No | Etiquetas de los sistemas del inventario. Sin etiquetas, entran todos | `scope_system_tags` |
| **Justificación del alcance** | texto largo | No | Resumen. No cambia al aprobarse el documento de alcance | `scope` |
| **Documento de alcance, versión N** | enlace | — | Versión vigente del [documento de alcance](sistema-gestion.md#documento-de-alcance), si la hay (C-07) | `documents.version` |

### Indicadores y alertas

| Elemento | Contenido |
|---|---|
| **Controles aplicables** | Aplicables sobre 38 |
| **Controles implantados** | Aplicables en «Implantado»; debajo, cuántos están «En progreso» |
| **Cumplimiento SoA** | Implantados sobre aplicables |
| Alertas | Controles aplicables sin justificación y sin iniciar, con **Ver controles con gaps** |
| **Progreso por dominio** | Por grupo A.2 a A.10: implantados y externalizados, en curso y planificados |

### Controles

**Vistas:**
- **Por dominio:** controles agrupados de A.2 a A.10.
- **Por sistema:** los controles aplicables de cada sistema en alcance, con el estado de su
  [AISIA](../glosario.md#evaluación-de-impacto-del-sistema-de-ia-aisia).

**Filtros:**
- búsqueda por código o título;
- aplicabilidad: Todos · Solo aplicables · Solo excluidos;
- estado: No iniciado · Planificado · En progreso · Implantado · Externalizado · Sin justificación.

Edición de un control (panel lateral):

| Campo | Tipo | Obligatorio | Descripción y valores | Origen (`tabla.columna`) |
|---|---|---|---|---|
| **Propuesta: Implantado** | solo lectura | — | Solo si hay propuesta: el motivo y, en borrador, **Aceptar propuesta**. Ver [Propuesta desde el plan de tratamiento](#propuesta-desde-el-plan-de-tratamiento) , [desde la Política de IA](#propuesta-desde-la-política-de-ia) y [desde los procedimientos](#propuesta-desde-los-procedimientos) | Calculada (`lib/soa/proposals.ts`) |
| Texto normativo | solo lectura | — | Descripción del control | `iso42001-catalog.ts` |
| **Aplicabilidad** | interruptor | — | ¿Aplica este control a tu SGIA? | `organization_soa_controls.is_applicable` |
| **Justificación de aplicabilidad/exclusión** | texto largo | Para aprobar, en los aplicables | Con **Sugerir con IA** | `justification` |
| **Estado de implantación** | selector | — | No iniciado · Planificado · En progreso · Implantado · Externalizado | `status` |
| **Propietario** | selector | No | Miembros de la organización | `owner_user_id` |
| **Evidencia asociada** | selector | No | Evidencias de los sistemas en alcance y de la organización. Las sustituidas solo se ven si son la elegida | `validation_evidence_id` |
| **Observaciones / Acciones pendientes** | texto largo | No | — | `notes` |
| **Sistemas en alcance** | solo lectura | — | Se vinculan automáticamente al guardar si el control aplica | `organization_soa_system_links` |

El propietario debe ser un miembro de la organización; si no, se muestra «El propietario seleccionado no
pertenece a la organización.».

#### Propuesta desde el plan de tratamiento

Un control aplicable que no está «Implantado» ni «Externalizado» propone **Implantado** cuando todos sus
sistemas vinculados tienen en su [plan de tratamiento](../glosario.md#plan-de-tratamiento) una acción de
mitigación completada, con evidencia válida, cuyo control sale de una
[plantilla de control](../glosario.md#plantilla-de-control) que corresponde a ese control del Anexo A, o es un control propio con ese equivalente indicado en el plan (C-16). La
correspondencia la mantiene la administración de la plataforma en **Administración › Catálogos › Plantilla ↔ Anexo A**
(`compliance.control_template_soa_controls`); la inicial está en
[la correspondencia aprobada](../producto/correspondencia-controles-anexo-a.md). Sin sistemas vinculados no hay
propuesta.

La lista muestra la etiqueta **Propuesta: Implantado** junto al estado, con el motivo al pasar el ratón, y el
panel lateral, el motivo completo: los controles implantados en cada sistema. La propuesta no cambia nada sola.

#### Propuesta desde la Política de IA

Los controles sobre la política son de la organización: se proponen aunque no tengan sistemas vinculados (C-05). Hace falta
una [Política de IA](sistema-gestion.md#documentos-de-la-organización) aprobada, con su PDF como evidencia válida y sin pasar
su revisión.

| Control | Se propone «Implantado» |
|---|---|
| A.2.2 | Con la política aprobada |
| A.2.3 | Con la política aprobada, cuyo apartado «Relación con otras políticas» es obligatorio |
| A.2.4 | Desde la segunda versión aprobada: la primera solo prevé la revisión |

El motivo cita la versión y la fecha de aprobación. Al aceptar, el PDF queda como **Evidencia asociada**, salvo que el control
ya tenga otra válida.

#### Propuesta desde los procedimientos

Con las mismas condiciones que la política, y también sin sistemas vinculados (C-25):

| Control | Se propone «Implantado» |
|---|---|
| A.6.1.3 | Con el procedimiento [Desarrollo responsable de la IA](sistema-gestion.md#procedimientos) aprobado |
| A.9.2 | Con el procedimiento [Uso responsable de la IA](sistema-gestion.md#procedimientos) aprobado |

Sin el procedimiento, estos dos controles se siguen proponiendo desde el plan de tratamiento. Los demás procedimientos no
proponen ningún control.

> TODO: confirmar un comportamiento de la edición de controles.
> - **Vista Por sistema:** muestra todos los controles aplicables en todos los sistemas en alcance, no los
>   vínculos reales.

## Acciones

| Acción | Quién | Qué hace | Efectos |
|---|---|---|---|
| **Guardar control** (solo en borrador) | Roles de edición | `updateSoAControl` | Actualiza el control y sus sistemas vinculados. Historial «Actualización de control aplicable» en cada sistema |
| **Aceptar propuesta** (solo en borrador) | Roles de edición | `acceptSoAProposal`: vuelve a calcular la propuesta y, si sigue vigente, pone el control en «Implantado» | Añade «Propuesta aceptada: …» a las observaciones y, si viene de la Política de IA o de un procedimiento, su PDF como evidencia. Historial en cada sistema vinculado y registro en **Cambios en controles** |
| **Setup rápido** › **Marcar aplicables** / **Marcar excluidos** (solo en borrador) | Roles de edición | Aplicabilidad en bloque | Pone los controles en «No iniciado» |
| **Sugerir con IA** (solo en borrador) | Roles de edición | Propone una justificación para el control, con el contexto de los sistemas y el alcance | Rellena el campo; no guarda |
| **Analizar AISIA** (solo en borrador) | Roles de edición | Lee las AISIA aprobadas de los sistemas en alcance y propone con IA la aplicabilidad y la razón de los 38 controles | Muestra las propuestas, marca las que cambian algo y permite invertir cada una |
| **Aplicar N cambios** (solo en borrador) | Roles de edición | `applySoASuggestions` | Guarda la aplicabilidad y la justificación propuestas |
| **Configurar Cabecera** (solo en borrador) | Roles de edición | `updateSoAMetadata`. No admite los datos de la aprobación | — |
| **Enviar a revisión** | Roles de edición | Comprueba la completitud y avisa de los controles aplicables sin justificación. Si se confirma igualmente, el servidor (`transitionSoAStatus`) lo rechaza: exige todos los aplicables justificados y una política de aprobación activa para la Declaración | Estado «En revisión», solicitud abierta en [Aprobaciones](aprobaciones.md). Registro de ciclo de vida |
| **En Aprobaciones** (en revisión) | Todos | Enlace a [Aprobaciones](aprobaciones.md), donde se decide. Si no hay solicitud pendiente, se muestra en su lugar «Sin solicitud de aprobación abierta: inicia una nueva revisión y envíala de nuevo.» | — |
| **Iniciar nueva revisión** | Administrador, Responsable del SGAI, CAIO | Devuelve a borrador (desde «En revisión» o «Aprobado») | Cancela la solicitud pendiente, si la hay. Registro de ciclo de vida |
| **Ver Historial** | Todos | Pestañas **Ciclo de vida** y **Cambios en controles** | — |
| **Exportar PDF** | Todos | Imprime desde el navegador la vista de impresión: portada, resumen y desglose de controles por grupo | — |

Cada guardado de un control queda en **Ver Historial › Cambios en controles**, y cada cambio de estado en
**Ciclo de vida**, con su autor.

> TODO: confirmar dos efectos secundarios.
> - **Aplicar propuestas:** también borra la justificación de los controles que quedan excluidos.
> - **Vista de impresión:** muestra «Página 1 de 1» fijo.

La decisión se toma en [Aprobaciones](aprobaciones.md): ver allí qué efecto tiene aprobarla o rechazarla
(al rechazarse vuelve a borrador). `transitionSoAStatus` solo admite `under_review` y `draft`. En la base de
datos, el disparador `trg_soa_lifecycle_rules` impide que una sesión de usuario pase la Declaración a
«Aprobado» («La Declaración de Aplicabilidad se aprueba en Aprobaciones.»): solo lo hace el efecto de la
aprobación.

## Validaciones

| Situación | Mensaje |
|---|---|
| Sin sistemas en alcance (Analizar AISIA) | «No hay sistemas en alcance. Define tags de alcance en la cabecera del SoA primero.» |
| Sin AISIA aprobadas | «No hay evaluaciones AISIA aprobadas para los sistemas en alcance. Aprueba al menos una AISIA antes de usar esta función.» |
| Enviar con controles aplicables sin justificación | «No se puede enviar a aprobación: N control(es) aplicable(s) carece(n) de justificación (…)» |
| Enviar sin política de aprobación activa | «No hay ninguna política de aprobación activa para la Declaración de Aplicabilidad. Configúrala en Administración › Flujos de aprobación antes de enviarla.» |
| Enviar sin permiso | «No tienes permisos para enviar el documento a revisión.» |
| Iniciar nueva revisión sin permiso | «No tienes permisos para reabrir el documento SoA.» |
| Aprobar fuera de Aprobaciones (base de datos) | «La Declaración de Aplicabilidad se aprueba en Aprobaciones.» |
| Aceptar una propuesta que ya no se cumple | «La propuesta ya no está vigente: revisa el control y cámbialo a mano si procede.» |
| Modificar la cabecera o los controles fuera de borrador | «La Declaración no está en borrador: inicia una nueva revisión para modificarla.» |
| Modificar la cabecera o los controles sin permiso | «No tienes permisos para modificar la Declaración de Aplicabilidad.» |
| Error de la IA | «Error en el motor de IA: …» / «No se pudo completar el análisis. Inténtalo de nuevo.» |

## Estados

```mermaid
stateDiagram-v2
  [*] --> Borrador: inicializar
  Borrador --> En_revisión: enviar a revisión
  En_revisión --> Aprobado: aprobar (en Aprobaciones)
  En_revisión --> Borrador: rechazar (en Aprobaciones)
  En_revisión --> Borrador: nueva revisión
  Aprobado --> Borrador: nueva revisión
```

Fuera de borrador, o sin un rol de edición, la vista bloquea la edición de controles, con el motivo en el panel,
y oculta **Setup rápido**, **Analizar AISIA** y **Configurar Cabecera**.

## Vistas relacionadas

- [Sistema de gestión](sistema-gestion.md): la Declaración es su paso 3. El alcance se puede editar en los dos sitios.
- [Documentos de la organización](sistema-gestion.md#documentos-de-la-organización): la Política de IA propone A.2.2 a A.2.4, y los procedimientos de desarrollo y de uso, A.6.1.3 y A.9.2.
- [Aprobaciones](aprobaciones.md): decisión de la Declaración.
- [AISIA](aisia.md): fuente de las propuestas. Al aprobarse una AISIA, los controles A.5.2 a A.5.5 pasan a
  «Implantado» si todos sus sistemas tienen AISIA aprobada.
- [Análisis de brechas](brechas.md): cada control aplicable que no está «Implantado» ni «Externalizado» es una
  brecha «Control de la Declaración sin implantar» en cada sistema vinculado (B17e3). Su enlace abre la
  Declaración con el panel del control (`?control=A.x.y`).
- [Biblioteca de evidencias](evidencias.md), [Ficha del sistema](ficha-sistema.md), [Dashboard](dashboard.md).
- Negocio: [Declaración de Aplicabilidad ISO 42001](../negocio/declaracion-aplicabilidad.md).
