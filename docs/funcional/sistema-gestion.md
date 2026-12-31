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
  - apps/web/app/(app)/plantillas/sgai-iso42001/documentos/actions.ts
  - apps/web/app/(app)/plantillas/sgai-iso42001/documentos/page.tsx
  - apps/web/app/(app)/plantillas/sgai-iso42001/documentos/[key]/org-document-client.tsx
  - apps/web/components/documents/document-parts.tsx
  - apps/web/lib/documents/org-documents.ts
  - apps/web/lib/documents/lifecycle-server.ts
  - supabase/migrations/20261230110000_documentos_organizacion.sql
  - apps/web/lib/documents/org-policy.ts
  - apps/web/lib/iso/clause-evidence.ts
  - apps/web/lib/approvals/effects.ts
  - apps/web/app/(app)/plantillas/sgai-iso42001/contexto/actions.ts
  - apps/web/app/(app)/plantillas/sgai-iso42001/contexto/context-client.tsx
  - apps/web/lib/iso/context.ts
  - apps/web/lib/iso/context-server.ts
  - supabase/migrations/20261231090000_contexto_partes_interesadas.sql
  - apps/web/lib/documents/org-scope.ts
  - apps/web/lib/documents/org-scope-server.ts
  - supabase/migrations/20261231100000_documento_alcance.sql
  - apps/web/lib/documents/org-system.ts
  - apps/web/lib/documents/org-system-server.ts
  - supabase/migrations/20261231110000_descripcion_sistema_gestion.sql
  - apps/web/lib/documents/org-procedures.ts
  - supabase/migrations/20261231120000_procedimientos.sql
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

Es el mismo dato que la cabecera de la Declaración de Aplicabilidad. Sirve de resumen y decide qué sistemas entran. El alcance
completo se redacta y se aprueba en el [documento de alcance](#documento-de-alcance), y la vista indica su versión vigente y si los
sistemas han cambiado desde entonces. Aprobarlo no modifica este dato. También indica la versión vigente de la
[descripción del sistema de gestión](#descripción-del-sistema-de-gestión) y lo que ha cambiado después.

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
| §4.1 | Hay al menos una cuestión externa y una interna vigentes, el cambio climático está valorado y no hay revisiones vencidas |
| §4.2 | Hay al menos una parte interesada vigente, todas tienen requisitos y todos los requisitos tienen decidido si se atienden |
| §4.3 | Hay un documento de alcance aprobado, con su PDF como evidencia válida, sin pasar su revisión y con los mismos sistemas que hay ahora en el alcance (C-07) |
| §4.4 | Hay una descripción del sistema de gestión aprobada, con su PDF como evidencia válida y sin pasar su revisión. Si después han cambiado los comités, las funciones o las aprobaciones, se sigue proponiendo y el motivo dice qué ha cambiado (C-09) |
| §5.2 | Hay una Política de IA aprobada, con su PDF como evidencia válida y sin pasar su revisión. El motivo recuerda que falta acreditar su comunicación. También si el control A.2.2 (Política de IA) está implantado en la Declaración, o hay vinculada una evidencia válida de tipo «Política de IA» |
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

Las que no están en el catálogo ni en la tabla (§4.4, §5.1, §6.1.1, §6.3, §7.3 a §7.5 y §10.1) no tienen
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

El orden del día recoge también los cambios del [contexto](#contexto-y-partes-interesadas) desde la revisión anterior:
lo añadido, modificado y cerrado (hasta cinco nombres de cada uno) y la valoración del cambio climático. Los recuentos de
sistemas y de requerimientos de la autoridad se conservan debajo. Las sesiones cerradas no cambian.

### Contexto y partes interesadas

Lo que piden §4.1 y §4.2 (C-06): en qué entorno trabaja la organización y quién tiene interés en cómo usa la IA.

- **Ruta:** `/plantillas/sgai-iso42001/contexto`. `?tab=partes` abre **Partes interesadas**.
- **Navegación:** **ISO 42001 › Contexto** y las cláusulas 4.1 y 4.2.

| Rol | Ver | Acciones permitidas |
|---|---|---|
| Todos los roles | Sí | Consultar |
| Administrador, Responsable del SGAI, CAIO, Analista de cumplimiento | Ídem | Añadir, editar, cerrar y reabrir |

La base de datos aplica la misma restricción (`can_edit_org_documents`). Nadie puede borrar.

**[Cuestiones](../glosario.md#cuestión-externa-o-interna)** (`organization_context_issues`)

| Campo | Obligatorio | Descripción y valores | Origen |
|---|---|---|---|
| **Tipo** | Sí | Externa · Interna | `kind` |
| **Categoría** | Sí | Externas: Legal y regulatoria, Mercado y competencia, Social, Económica, Tecnología. Internas: Tecnología, Gobierno y organización, Personas y competencias, Recursos, Cultura y valores | `category` |
| **Cuestión** | Sí | — | `title` |
| **Descripción** | No | — | `description` |
| **Cómo afecta al sistema de gestión** | Sí | — | `effect` |
| **Responsable** | No | Miembros activos | `owner_profile_id` |
| **Próxima revisión** | Sí | 12 meses por defecto. En rojo si ha vencido | `review_date` |

**Cambio climático** (`organization_climate_assessments`, una por organización): **Pertinente** o **No pertinente**
(`relevant`), **Justificación** (`justification`, siempre obligatoria) y **Próxima revisión** (`review_date`).

**[Partes interesadas](../glosario.md#parte-interesada)** (`organization_interested_parties`) y sus requisitos (`organization_interested_party_requirements`)

| Campo | Obligatorio | Descripción y valores | Origen |
|---|---|---|---|
| **Nombre** | Sí | — | `name` |
| **Externa o interna** | Sí | — | `kind` |
| **Tipo** | Sí | Clientes, Personas afectadas, Autoridades y reguladores, Proveedores, Socios y colaboradores, Personal, Dirección y propiedad, Otra | `party_type` |
| **Notas** | No | — | `notes` |
| **Requisito** | Sí | Qué necesita o espera. Una parte puede tener varios | `requirement` |
| **Origen** | Sí | Ley o regulación, Contrato o acuerdo, Expectativa, Política interna | `source` |
| **¿Se atiende en el sistema de gestión?** | No | Sin decidir · Sí · No | `addressed` |
| **Cómo se atiende** / **Por qué no se atiende** | Con la decisión tomada | — | `treatment` |

- **Sugerencias:** cuestiones y partes habituales según el sector, el tamaño, los países y los marcos aplicables del perfil
  regulatorio. Abren el formulario relleno; no se guarda nada hasta que una persona lo hace. Lo ya registrado, aunque esté
  cerrado, no se vuelve a sugerir.
- **Cerrar:** pide un motivo y lo conserva con su fecha. Lo cerrado no se edita: antes hay que reabrirlo. Los requisitos de
  una parte cerrada no cuentan.
- **Revisión vencida:** se avisa en la pantalla y §4.1 deja de proponerse. No crea tareas. **Revisada sin cambios** la
  aplaza 12 meses desde hoy.
- **Qué cuenta como cambio:** el contenido. Cambiar el responsable o la fecha de revisión no cuenta.

### Documentos de la organización

Los que pide la norma y no pertenecen a un sistema de IA (C-04): la **Política de IA** (§5.2), el
**Alcance del sistema de gestión** (§4.3, C-07), la **Descripción del sistema de gestión** (§4.4, C-09) y los
[procedimientos](#procedimientos) (§7.5, C-25).

- **Ruta:** `/plantillas/sgai-iso42001/documentos` (lista), `/documentos/ai_policy`, `/documentos/aims_scope`, `/documentos/aims_description`, `/documentos/responsible_development`, `/documentos/responsible_use` y `/documentos/procedure/[series]` (un procedimiento propio). `?version=` abre una versión.
- **Navegación:** **ISO 42001 › Documentos**, las cláusulas 4.3, 4.4, 5.2 y 7.5, la cabecera de la Declaración (alcance) y la solicitud en [Aprobaciones](aprobaciones.md).

| Rol | Ver | Acciones permitidas |
|---|---|---|
| Todos los roles | Sí | Consultar todas las versiones y descargar los PDF |
| Administrador, Responsable del SGAI, CAIO, Analista de cumplimiento | Ídem | Empezar, redactar, enviar, volver a borrador, preparar versión nueva y generar PDF. En los procedimientos propios, además, crear, cambiar el nombre, descartar y retirar |

La base de datos aplica la misma restricción de redacción (`can_edit_org_documents`).

| Campo | Descripción | Origen |
|---|---|---|
| Estado | **Sin empezar**, **Borrador**, **En revisión** o **Vigente**, con la versión en preparación si la hay | `documents.status` |
| **Versión vigente** | Número y fecha de aprobación | `documents.version`, `approved_at` |
| **Próxima revisión** | Aprobación más la vigencia de la plantilla: 12 meses en todas. En rojo si ha vencido | `document_templates.validity_months` |
| Apartados | Texto con una guía en cada uno. En la política, once obligatorios y uno opcional, «Usos no permitidos». En el alcance, ocho obligatorios. En la descripción, siete obligatorios, uno opcional y, si procede, los trece del Art. 17. Los de los procedimientos, en [su sección](#procedimientos) | `documents.content` |
| **Entregables** | PDF de todas las versiones | `document_renders` |
| **Versiones** | Estado y fecha de cada versión, con enlace para verla | `documents` |

- **Aprobación por defecto:** quien redacta o envía no decide. Se cambia en [Flujos de aprobación](ajustes.md).
  - «Política de IA (DP-01)»: consulta al Comité de IA y aprobación del rol Directivo. Sin Comité de IA, la consulta se omite
    y consta en la solicitud.
  - «Alcance del sistema de gestión (DP-01)»: la Revisión por la Dirección o, si no está constituida, el rol Directivo.
  - «Descripción del sistema de gestión (DP-01)»: el rol Responsable del SGAI. Si solo hay uno, tiene que prepararla y enviarla otra persona con permiso.
  - «Procedimientos (DP-01)»: una sola política para los tres tipos, con el mismo aprobador.
- **Versión nueva:** copia el contenido en un borrador. La aprobada sigue vigente hasta que se aprueba la nueva; entonces
  queda **Sustituido**. Solo puede haber una versión en preparación.
- **PDF:** evidencia de la organización. El de la política es de tipo `EVT-DOC-01`; los demás no llevan tipo del catálogo. Si la versión está aprobada nace válida y caduca en la
  próxima revisión del documento; si no, queda pendiente de revisión.

**Al aprobarse una versión (C-05):**

1. Se genera su PDF. El responsable de la evidencia es quien envió el documento: recibe los avisos de caducidad de 30 y 7 días.
2. El PDF se vincula a su cláusula (§5.2, §4.3 o §4.4), que propone «Resuelta». Los de los procedimientos se vinculan a §7.5, que no propone nada.
3. Los PDF aprobados anteriores del mismo documento pasan a **Sustituida** y dejan de estar vinculados a la cláusula.
4. Con la política, la [Declaración](declaracion-aplicabilidad.md#propuesta-desde-la-política-de-ia) propone los controles A.2.2 a A.2.4; con los procedimientos de desarrollo y de uso, A.6.1.3 y A.9.2. Los que ya
   citaban un PDF anterior pasan a citar el nuevo si la Declaración está en borrador; si no, al volver a borrador.

Si el PDF falla, la aprobación vale igual y [Aprobaciones](aprobaciones.md) muestra un aviso: se genera con **Generar PDF**, que
aplica los mismos pasos. Es también lo que hay que hacer con una política aprobada antes de C-05.

#### Documento de alcance

| Apartado | Origen |
|---|---|
| **Actividades y unidades incluidas** | Se redacta. Al empezar se copia la **Descripción del alcance**, si la hay |
| **Ubicaciones**, **Papel de la organización frente a la IA**, **Límites e interfaces con terceros**, **Exclusiones y su justificación** | Se redactan |
| **Sistemas de IA dentro del alcance** | Lo pone la aplicación: sistemas no retirados con alguna de las etiquetas del alcance |
| **Cuestiones externas e internas**, **Partes interesadas y sus requisitos** | Los pone la aplicación, con lo vigente en [Contexto](#contexto-y-partes-interesadas) |

- Los apartados que pone la aplicación admiten texto añadido. Si no hay datos ni texto, cuentan como sin cubrir y no se puede enviar.
- **En borrador** muestran los datos de ahora. **Al enviarlo a aprobación** se fijan (`documents.frozen_data`) y no cambian después; al
  volver a borrador, se recomponen.
- **Si después entra o sale un sistema**, la versión en revisión o vigente avisa de cuáles son, y §4.3 deja de proponerse hasta
  aprobar una versión nueva. Un cambio de nombre no cuenta. Una cláusula ya resuelta no cambia.

#### Descripción del sistema de gestión

| Apartado | Origen |
|---|---|
| **Procesos, entradas, salidas y responsables**, **Interacción entre los procesos** | Se redactan. Al empezar se copia un texto de partida con los ocho procesos que cubre la aplicación (`SYSTEM_DOC_STARTER`), que hay que revisar y adaptar. Quien empieza el documento consta como su autor y no puede aprobarlo |
| **Procesos externos o de terceros**, **Mantenimiento y mejora** | Se redactan |
| **Comités** | Los pone la aplicación: comités activos, con sus miembros activos, quórum y periodicidad |
| **Responsable del SGAI y funciones designadas** | Los pone la aplicación. Una función sin nadie figura como «sin designar» |
| **Quién aprueba qué** | Lo pone la aplicación, con las políticas activas de [Flujos de aprobación](ajustes.md) |
| **Documentos de la organización vigentes** | Los pone la aplicación. Opcional |
| **Gestión de la calidad del proveedor** (AI Act, Art. 17) | Trece apartados, uno por cada aspecto del Art. 17.1. Se redactan y son opcionales |

- Los datos de la aplicación se fijan al enviarlo, como en el documento de alcance.
- **Si después cambian los comités, las funciones o las aprobaciones**, la versión en revisión o vigente dice cuáles se han añadido,
  quitado o cambiado. No avisa de los cambios en los documentos vigentes. §4.4 se sigue proponiendo.
- **El bloque del Art. 17** solo aparece si hay algún sistema de alto riesgo, no retirado, del que la organización sea proveedora, o si ya
  tiene texto. No impide enviar el documento.
- **Obligación del Art. 17:** con los trece apartados redactados y el documento vigente, se propone «Resuelta» en la ficha de los
  sistemas de alto riesgo de los que la organización es proveedora. La acepta una persona.

> TODO: confirmar con normativa el texto de partida de los procesos, los apartados de la plantilla frente a §4.4 y la lista de aspectos del AI Act, Art. 17.1.

#### Procedimientos

| Documento | Cuántos | Apartados |
|---|---|---|
| **Desarrollo responsable de la IA** (A.6.1.3) | Uno | Ocho, todos obligatorios: objeto y alcance, fases, criterios de paso, revisiones y pruebas, datos, participación de personas expertas y usuarias, control de cambios y responsables |
| **Uso responsable de la IA** (A.9.2) | Uno | Seis, todos obligatorios: objeto y alcance, solicitud y aprobación de un uso, condiciones y usos no permitidos, supervisión humana, incidentes y suspensión del uso, y responsables |
| **Otros procedimientos** (§7.5) | Los que hagan falta, cada uno con su nombre | Seis: objeto, alcance, responsables, desarrollo, registros que genera y, opcional, documentos relacionados |

- **Texto de partida** (`PROCEDURE_STARTERS`): solo en los apartados que describen lo que la aplicación ya hace. En el de desarrollo, las
  fases y los criterios de paso, con el recorrido del sistema. En el de uso, la solicitud, la supervisión humana y los incidentes. Hay
  que revisarlo y adaptarlo. Quien empieza el documento consta como autor de esos apartados y no puede aprobarlo.
- **Nombre:** obligatorio, de hasta 120 caracteres y distinto de los demás procedimientos no retirados, sin contar mayúsculas ni tildes.
  Se cambia en borrador; la lista muestra el de la versión vigente.
- **Descartar borrador:** borra la versión en preparación. Si hay una vigente, no cambia. En revisión, antes hay que volver a borrador.
- **Retirar:** solo un procedimiento vigente y sin otra versión en preparación. Pide un motivo y no se deshace. Queda en **Retirados**, con
  sus versiones y sus PDF.
- **En los dos casos** los PDF se conservan en [Evidencias](evidencias.md) como **Sustituida** y dejan de acreditar cláusulas.
- **§7.5 no se propone:** los PDF quedan vinculados, y una persona decide si la cláusula está resuelta.
- Un procedimiento ya escrito en un fichero no se sube aquí: se adjunta en [Evidencias](evidencias.md).

> TODO: confirmar con normativa los apartados y el texto de partida de los procedimientos frente a ISO/IEC 42001, A.6.1.3 y A.9.2.

## Acciones

| Acción | Quién | Qué hace | Efectos |
|---|---|---|---|
| **Continuar** | Todos | Lleva a lo primero que falta | — |
| **Guardar alcance** | Administrador, Responsable del SGAI, CAIO, DPO, Analista de cumplimiento | Guarda la descripción y las etiquetas | Auditoría (`org.sgai_scope_updated`). Cambia los sistemas en alcance de la Declaración |
| **Abrir la Declaración** / **Empezar la Declaración** | Todos | Abre la [Declaración de Aplicabilidad](declaracion-aplicabilidad.md) | — |
| **Guardar** (cláusula) | Administrador, Responsable del SGAI, Analista de cumplimiento | Guarda la cláusula y sus evidencias | Auditoría (`org.sgai_obligation_updated`) |
| **Aceptar propuesta** | Ídem | Resuelve la cláusula con el motivo propuesto | Ídem |
| **Guardar**, **Cerrar**, **Reabrir**, **Revisada sin cambios** (contexto) | Administrador, Responsable del SGAI, CAIO, Analista de cumplimiento | Cambia el contexto o las partes interesadas | Auditoría (`org.context_updated`) |
| **Empezar documento**, **Preparar versión nueva** | Administrador, Responsable del SGAI, CAIO, Analista de cumplimiento | Crea el borrador | Auditoría (`org.document_changed`) |
| **Enviar a aprobación** / **Volver a borrador** | Ídem | Abre o cancela la solicitud | Auditoría (`org.document_changed`) y aviso a quien decide |
| **Crear procedimiento**, **Cambiar nombre**, **Descartar borrador**, **Retirar** | Ídem | Gestiona los procedimientos propios (C-25) | Auditoría (`org.document_changed`) |
| **Generar PDF** | Ídem | PDF de la versión que se muestra | Evidencia de la organización. Si la versión está aprobada, los mismos efectos que al aprobarse |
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

- **Enviar un documento con apartados obligatorios vacíos:** «No se puede enviar a aprobación con apartados obligatorios sin
  cubrir: {apartados}.» El botón se desactiva mientras hay un apartado en edición.
- **Enviar un documento que nadie puede aprobar:** «No se puede enviar: nadie más puede decidir por el rol Directivo. […]».
- **Decidir un requisito sin explicarlo:** «Explica cómo se atiende.» o «Explica por qué no se atiende.»
- **Valorar el cambio climático sin motivo:** «Justifica la valoración, también si no es pertinente.»
- **Cerrar sin motivo:** «Explica por qué se cierra.»
- **Preparar una segunda versión:** «Ya hay una versión en preparación.»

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
