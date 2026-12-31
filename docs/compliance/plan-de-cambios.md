# Plan de cambios de CompaaS IA para la ISO/IEC 42001 y el RIA

Estado: borrador. Cubre la ISO/IEC 42001 y el RIA. Verificado por lectura del código en `1ba8183`; no se ha ejecutado la aplicación. El contenido del Ómnibus (Reglamento (UE) 2026/1744) se toma del informe de normativa; no se ha contrastado con el texto legal.

**Leyenda.** CONFIRMADO: el hueco existe en el código. EXISTE: la aplicación ya lo tiene. NO VERIFICABLE: el código no permite decidirlo. Esfuerzo orientativo: S, hasta 2 días; M, de 3 a 5; L, más de 5. **[VERIFICAR]**: referencia normativa que no procede de los documentos de trazabilidad o que estos dejan sin confirmar.

## 1. Resumen ejecutivo

- De los 65 requisitos de la ISO, 57 tienen algo en «Qué falta»; de las 61 obligaciones del RIA, 53. Se abordan con 50 cambios: 22 pequeños, 22 medianos y 6 grandes.
- **Tres asuntos urgentes:**
  - **C-31.** Tras editar un sistema, la reclasificación no se puede resolver: la pantalla para hacerlo existe, pero un fallo impide que se abra. Al corregirlo hay que arreglar también cómo guarda las obligaciones y quién puede hacerlo.
  - **C-32.** Faltan dos prácticas prohibidas aplicables desde el 2 de diciembre de 2026. Un sistema afectado se clasifica hoy como permitido.
  - **C-01.** Cualquier miembro puede cambiar la cabecera de una Declaración de Aplicabilidad aprobada.
- **Otros problemas que los informes no recogen:**
  - La política de IA se acepta como prueba de los objetivos de §6.2 (C-02).
  - El apetito al riesgo se guarda, pero ninguna regla lo usa (C-15).
  - El onboarding y el perfil usan escalas distintas para el tamaño de la organización (C-49).
- **Ya existe, aunque los informes no lo vieran o lo dieran por ausente:**
  - ISO: revisión anual de la AISIA (8.4), hechos que activan la reevaluación (8.2) y aviso al pasar a producción con el plan incompleto.
  - RIA: efecto de las exclusiones (art. 2), bloqueo de prácticas prohibidas (art. 5), secciones B y C del anexo VIII (arts. 49.2 y 26.8), avisos por suspensión (art. 26.5) e informe anual de biometría (art. 26.10).
- **Lo que más falta para certificar la ISO:** documentos de organización, objetivos e indicadores, auditoría interna y no conformidades.
- **Lo que más falta para el RIA:** Ómnibus y calendario, y las obligaciones del proveedor sobre conformidad.
- **Lo que más rinde para las dos normas:** C-18 a C-24.

### Hoja de ruta

| Fase | Cambio | Cubre | Esfuerzo | Depende de |
|---|---|---|---|---|
| **0. Urgente** | **C-31** Desbloquear la reconciliación de la clasificación | Arts. 6.2, 27 y 53 | S | D-9 |
| | **C-32** Prácticas prohibidas nuevas y art. 4 | Arts. 4 y 5 | M | C-31, D-7 |
| | **C-01** Proteger la Declaración de Aplicabilidad | 4.3 | S | — |
| **1. Rápidos** | **C-47** Domicilio en la ficha del registro UE | Art. 49.1 | S | — |
| | **C-46** Obligaciones correctas en la vista previa | Art. 50.1, hallazgos | S | — |
| | **C-50** Sistemas clasificados con el motor anterior | Hallazgos | S | C-31 |
| | **C-48** Plazos de conservación | Art. 18 | S | — |
| | **C-45** Textos del catálogo y de la clasificación | Art. 21, hallazgos | S | — |
| | **C-49** Tamaño de la organización y pymes | Art. 11, hallazgos | S | — |
| | **C-02** Corregir las evidencias de §9.2 y §6.2 | 6.2, 9.2 | S | — |
| | **C-27** Corregir las citas normativas erróneas | A.6.2.2, hallazgos | S | — |
| | **C-26** Nombres de los controles del anexo A | Hallazgos | S | — |
| | **C-28** Tarjeta de dependencias externas | Hallazgos | S | — |
| | **C-03** Completar el catálogo: 27 cláusulas | 17 cláusulas | S | C-02, D-1 |
| | **C-16** Comparar el plan de tratamiento con el anexo A | 6.1.3 | S | — |
| | **C-08** Compromiso de la dirección en la revisión anual | 5.1, 7.1 | S | C-03 |
| | **C-30** Confirmar antes de pasar a producción | A.6.2.5 | S | — |
| | **C-29** Marca CompaaS IA en los textos visibles | Hallazgos | S | — |
| **2. Documentos y contexto** | **C-04** Documentos de organización | 7.5; base de C-05, C-07, C-09, C-15 y C-25 | M | — |
| | **C-05** Política de IA | 5.2, A.2.2 a A.2.4 | M | C-03, C-04 |
| | **C-06** Contexto y partes interesadas | 4.1, 4.2, 9.3 | M | C-03 |
| | **C-07** Documento de alcance | 4.3 | S | C-01, C-04, C-06 |
| | **C-09** Descripción del sistema de gestión | 4.4 | S | C-04 |
| | **C-25** Procedimientos | 7.5, A.6.1.3, A.9.2 | S | C-04, C-05 |
| **3. Ciclo de mejora** | **C-13** No conformidades y mejora | 10.1, 10.2 | M | C-03 |
| | **C-12** Auditoría interna | 9.2 | M | C-02, C-13 |
| | **C-11** Objetivos e indicadores | 6.2, 9.1, A.6.1.2, A.9.3 | M | C-02 |
| | **C-14** Cambios y recursos del sistema de gestión | 6.3, 7.1 | M | C-03, C-08 |
| | **C-15** Criterios de riesgo y riesgos del sistema de gestión | 6.1.1 | M | C-04, C-06, D-5 |
| **4. Todos los sistemas** | **C-24** Requisitos, pruebas y aceptación | A.6.2.2, A.6.2.4 | M | — |
| | **C-22** Controles operativos fuera de alto riesgo | A.6.2.5, A.6.2.6, A.6.2.8 | M | D-4 |
| | **C-23** Documentación técnica y recursos | A.4.2, A.4.4, A.4.5, A.6.2.3, A.6.2.7, A.8.2 | M | — |
| | **C-17** Competencias y plan de formación | 7.2, A.4.6 | M | D-2 |
| | **C-10** Difusión y acuse de lectura | 5.2, 7.3 | M | C-05, D-2 |
| **5. Grandes, para ambas normas** | **C-18** Plan de comunicación | 7.4, A.8.5 | L | C-06 |
| | **C-19** Canal de inquietudes y reclamaciones | A.3.3, A.8.3 | L | C-13, D-6 |
| | **C-20** Proveedores, clientes y responsabilidades | 8.1, A.10.2 a A.10.4 | L | — |
| | **C-21** Datos de desarrollo | A.4.3, A.7.2 a A.7.6 | L | — |
| **6. RIA: Ómnibus y proveedor** | **C-33** Resto de cambios del Ómnibus | Arts. 2, 6, 25, 27 y 49.2 | M | C-32, D-7 |
| | **C-34** Calendario de aplicación | Arts. 50.2, 111 y 113 | M | D-7, D-8 |
| | **C-37** Registros de eventos del proveedor | Arts. 12 y 19 | S | C-22 |
| | **C-44** Categorías especiales para detectar sesgos | Art. 4 bis | S | C-21, C-33 |
| | **C-39** Transparencia | Art. 50 | M | C-18 |
| | **C-35** Evaluación de la conformidad | Arts. 8, 16, 40 a 44, 47 y 48 | L | C-23, C-24 |
| | **C-36** Medidas correctoras y retirada | Art. 20 | M | C-13, C-20 |
| | **C-43** Vigilancia poscomercialización e informe de incidente | Arts. 72 y 73 | M | — |
| | **C-38** Importador, distribuidor y representante | Arts. 22 a 24 y 54 | M | C-20 |
| **7. Según demanda** | **C-40** Modelos de IA de uso general | Arts. 51 a 53 y 55 | L | C-31, D-10 |
| | **C-41** Biometría remota en diferido | Art. 26.10 | M | D-10 |
| | **C-42** Pruebas en condiciones reales | Arts. 60 y 61 | M | D-10 |

Las fases 2 a 6 pueden solaparse: las dependencias mandan sobre el orden de la tabla.

### Decisiones que necesita el responsable

- **D-1. Ampliar DP-09. Aceptada el 2026-12-30.** Esa decisión fijó 10 cláusulas. Con C-03 serán 27, y un cliente con 10 de 10 pasará a 10 de 27. Recomendación: añadir las 17 de una vez y explicarlo en la pantalla.
- **D-2. Personas sin usuario.** El acuse de lectura y la formación solo llegan a miembros de la aplicación. Recomendación: un registro de personas sin acceso para la formación (C-17) y una evidencia de grupo para el acuse (C-10).
- **D-3. Publicación externa de la política.** Recomendación: PDF descargable y registro de dónde se publicó, sin página pública.
- **D-4. Exigencia por ISO fuera de alto riesgo.** Recomendación: pedir los controles operativos a los sistemas del alcance cuando el control del anexo A es aplicable en la Declaración. Al principio, sin que su falta quite la etapa «Vigente».
- **D-5. Apetito al riesgo.** Recomendación: que documente los criterios y genere avisos, sin cambiar las zonas ni los niveles de aprobación, que siguen siendo del motor de reglas.
- **D-6. Canal abierto.** Exige una página pública y admitir comunicaciones anónimas. Recomendación: hacerlo como producto y validarlo antes con legal y el DPO.
- **D-7. Quién valida el Ómnibus. Aceptada el 2026-12-28.** El motor necesita el texto exacto de los supuestos, sus excepciones y sus fechas. Recomendación: que normativa entregue una ficha firmada por cada cambio y que ninguna regla se publique sin ella. La de las dos prácticas prohibidas, ya.
- **D-8. Obligaciones aún no aplicables.** Recomendación: mostrarlas con «Aplicable desde…», permitir trabajarlas y no contarlas como gap vencido.
- **D-9. Quién concilia una clasificación. Aceptada el 2026-12-28.** Recomendación inmediata: Administrador, Responsable del SGAI y Analista de cumplimiento. La aprobación completa de DP-01, con el Comité de IA en alto riesgo, sigue pendiente y es un cambio aparte.
- **D-10. Casos poco frecuentes.** Recomendación: no desarrollar C-40, C-41 ni C-42 hasta que haya un cliente que los necesite. Mientras, se mantienen el registro de la obligación y sus evidencias.

## 2. ISO/IEC 42001 · Capítulo 4, Contexto de la organización

### 4.1 Contexto de la organización · Parcial

**Verificación: CONFIRMADO.** El perfil regulatorio existe (`organizacion/tabs/perfil-regulatorio.tsx`, tabla `fluxion.organizations`). No hay registro de cuestiones externas e internas ni valoración del cambio climático. §4.1 no está en `SGAI_CLAUSES` (`lib/iso/management-system.ts:13`).

**Matiz:** la revisión por la dirección ya incluye el punto «Cambios en las cuestiones externas e internas» (`lib/iso/management-review.ts:21`), pero lo rellena con recuentos de sistemas.

**Cambio:** C-06 y C-03. **Quién:** el producto aporta el registro; el análisis es del cliente o de consultoría.

### 4.2 Partes interesadas y sus requisitos · No soportado

**Verificación: CONFIRMADO.** No hay tabla ni pantalla. Lo más parecido es un apartado de texto de la AISIA sobre consulta a partes interesadas, que es por sistema. El punto de la revisión por la dirección (`management-review.ts:22`) solo cuenta requerimientos de la autoridad.

**Cambio:** C-06 y C-03. **Quién:** producto, con una lista inicial de partes habituales como propuesta; consultoría para identificar sus requisitos.

### 4.3 Alcance del sistema de gestión · Parcial

**Verificación: CONFIRMADO, con una parte que EXISTE.** Hay un texto libre «Justificación del alcance» (`organization_soa_metadata.scope`) y etiquetas que seleccionan sistemas (`scope_system_tags`). El «No definido» de la organización de prueba indica que ese texto está vacío, no que falte el campo. Falta el documento con límites, exclusiones y relación con 4.1 y 4.2.

**Error adicional:** el alcance se puede cambiar con la Declaración ya aprobada (C-01).

**Cambio:** C-01, C-07 y C-03. **Quién:** producto; consultoría para fijar los límites.

### 4.4 Sistema de gestión de la IA · Parcial

**Verificación: CONFIRMADO.** **ISO 42001 › Sistema de gestión** sigue cláusulas, pero no describe los procesos ni cómo se relacionan.

**Cambio:** C-09 y C-03. **Quién:** producto para la plantilla y los datos que ya tiene la aplicación; consultoría para los procesos propios del cliente.

**Ambas normas:** según la trazabilidad conjunta, esta descripción serviría también para el sistema de gestión de la calidad del art. 17 del RIA.

## 3. ISO/IEC 42001 · Capítulo 5, Liderazgo

### 5.1 Liderazgo y compromiso · Parcial

**Verificación: CONFIRMADO, con una base que EXISTE.** Las sesiones del comité Revisión por la Dirección tienen orden del día, acuerdos con tarea y acta. Los puntos fijos no incluyen recursos ni comunicación de la importancia del sistema. La mejora sí está (`mejora` y `resultados`). El acta solo se vincula a §9.3 (`linkReviewMinutesToClause`, `lib/iso/management-review-server.ts`).

**Cambio:** C-08 y C-03. **Quién:** producto para dejar constancia; el compromiso es de la dirección.

### 5.2 Política de IA · Solo registro

**Verificación: CONFIRMADO.** El propio código lo dice: `lib/governance/approval-map.ts:109` define quién prepara, revisa y aprueba la política y añade «No existe todavía en la aplicación». Ninguna de las 13 políticas de aprobación sembradas la cubre. EXISTE el tipo de evidencia `EVT-DOC-01` «Política de IA», pero el catálogo lo exige en §6.2 (C-02).

**Cambio:** C-05, C-10 y C-03. **Quién:** producto para plantilla, ciclo y difusión; la redacción puede ser consultoría.

### 5.3 Roles, responsabilidades y autoridades · Soportado, con observación

**Verificación: CONFIRMADO.** Las funciones existen (`governance_designations`, roles múltiples, comités). Solo falta la cláusula en el catálogo.

**Cambio:** C-03, con propuesta por datos. **Quién:** producto.


## 4. ISO/IEC 42001 · Capítulo 6, Planificación

### 6.1.1 Riesgos y oportunidades. Criterios de riesgo · Parcial

**Verificación: CONFIRMADO.** Las reglas existen en código: zonas, nivel de aprobación y cadencia (`lib/fmea/treatment-plan-rules.ts`, `lib/fmea/lifecycle-rules.ts`). No hay un documento de criterios ni un registro de riesgos del sistema de gestión; `business_risk_assessments` exige un sistema de IA.

**Error adicional:** `organizations.apetito_riesgo` solo se guarda y se muestra. Ninguna regla lo lee, así que hoy no marca qué riesgo es aceptable, como supone el informe.

**Cambio:** C-15 y C-03. **Quién:** producto; consultoría para fijar criterios. **Ambas normas:** art. 9.

### 6.1.2 Evaluación del riesgo · Soportado, con observación

**Verificación: CONFIRMADO**, solo falta en el catálogo. **Cambio:** C-03, con propuesta a partir de las evaluaciones aprobadas. **Quién:** producto.

### 6.1.3 Tratamiento del riesgo · Soportado, con observación

**Verificación: CONFIRMADO en el plan; los datos EXISTEN.** La correspondencia entre los controles CTL y el anexo A está en `compliance.control_template_soa_controls` (47 plantillas) y se mantiene en **Datos › Plantilla ↔ Anexo A**. Alimenta las propuestas de la Declaración, pero el plan no la muestra.

**Cambio:** C-16 y C-03. **Quién:** producto. **Ambas normas:** art. 9.

### 6.2 Objetivos de la IA · Solo registro

**Verificación: CONFIRMADO.** Solo existe la tarjeta de la cláusula. Además, la evidencia que exige es la política de IA (C-02).

**Cambio:** C-11 y C-02. **Quién:** producto; la dirección fija los objetivos.

### 6.3 Planificación de cambios · No soportado

**Verificación: CONFIRMADO.** `reevaluation_triggers` y `ai_system_history` son por sistema. **Cambio:** C-14 y C-03. **Quién:** producto.

## 5. ISO/IEC 42001 · Capítulo 7, Apoyo

### 7.1 Recursos · Solo registro

**Verificación: CONFIRMADO.** **Cambio:** C-14 y C-08. **Quién:** producto para el registro; la dirección asigna los recursos.

### 7.2 Competencia · Parcial

**Verificación: CONFIRMADO.** `member_trainings` solo admite alfabetización y supervisión de un sistema, y exige un perfil de usuario. No hay competencias por rol ni evaluación de eficacia. Además, la aplicación propone §7.2 como resuelta solo con la alfabetización de todos los miembros, que es menos de lo que falta según el informe.

**Cambio:** C-17. **Quién:** producto para el registro; la formación puede ser un servicio. **Ambas normas:** art. 4.

### 7.3 Toma de conciencia · No soportado

**Verificación: CONFIRMADO.** No hay acuses de lectura de documentos. **Cambio:** C-10 y C-03. **Quién:** producto; las campañas pueden ser un servicio.

### 7.4 Comunicación · No soportado

**Verificación: CONFIRMADO.** `external_notices` deja constancia de avisos, pero solo por una suspensión o un incidente, y solo a proveedor, importador, distribuidor o autoridad. **Cambio:** C-18 y C-03. **Quién:** producto; el contenido es del cliente. **Ambas normas:** arts. 13, 26.7, 26.11 y 50.

### 7.5 Información documentada · Parcial

**Verificación: CONFIRMADO para los documentos propios; las versiones de evidencias EXISTEN** (`system_evidence_versions`). El MFA que el informe cuenta como soporte no se exige: la propia pantalla dice «No bloquea el acceso aún».

**Cambio:** C-04, C-25 y C-03. Que el MFA no se aplica ya consta en `docs/_inventario.md`, y aquí no se duplica. **Quién:** producto. **Ambas normas:** art. 18; el plazo de conservación está en C-48.

## 6. ISO/IEC 42001 · Capítulo 8, Operación

### 8.1 Planificación y control operacional · Soportado, con observación

**Verificación: CONFIRMADO.** Los proveedores son texto en la ficha (`external_provider`, `critical_providers`). **Cambio:** C-20. **Quién:** producto. **Ambas normas:** arts. 22 a 25.

### 8.2 Evaluaciones del riesgo periódicas · Soportado, con duda

**Verificación: EXISTE.** Seis hechos activan la reevaluación (`lib/evaluation-status/reevaluation.ts`): incidente grave, cambio de supuestos del RIA, revisión de la evaluación vencida, reglas de clasificación actualizadas, y revisión anual de la FRIA y de la AISIA. **Cambio:** ninguno.

### 8.3 Aplicación del tratamiento · Soportado, con observación

**Verificación: CONFIRMADO**, solo falta en el catálogo. **Cambio:** C-03, con propuesta a partir de las acciones cerradas con evidencia. **Quién:** producto.

### 8.4 Evaluaciones del impacto periódicas · Parcial

**Verificación: EXISTE la revisión programada; CONFIRMADO el hueco del catálogo.** A los 12 meses de aprobarse la AISIA, el cron diario abre «Revisión anual de la AISIA» (`detectPeriodicReevaluations`), y el expediente aprobado muestra la fecha límite. Sin una AISIA aprobada no se ve.

**Cambio:** C-03, con propuesta por AISIA aprobadas y en plazo. **Quién:** producto. **Para normativa:** revisar el estado «Parcial».

## 7. ISO/IEC 42001 · Capítulo 9, Evaluación del desempeño

### 9.1 Seguimiento, medición, análisis y evaluación · Parcial

**Verificación: CONFIRMADO a nivel de organización; por sistema EXISTE** (`system_monitoring_plan`: indicadores, umbral, fuente, frecuencia y responsable). **Cambio:** C-11. **Quién:** producto. **Ambas normas:** arts. 26.5 y 72.

### 9.2 Auditoría interna · Solo registro

**Verificación: CONFIRMADO**, también la evidencia equivocada. `ai_systems.next_audit_date` es una fecha suelta por sistema. **Cambio:** C-12 y C-02. **Quién:** producto para programa, hallazgos e informe; la auditoría puede ser un servicio, cuidando que no la haga quien implantó el sistema.

### 9.3 Revisión por la dirección · Soportado, con observación

**Verificación: CONFIRMADO con matiz.** Los puntos de contexto y partes interesadas EXISTEN en el orden del día; les faltan datos propios. **Cambio:** C-06. C-11, C-12 y C-13 alimentarán los puntos de desempeño. **Quién:** producto.

## 8. ISO/IEC 42001 · Capítulo 10, Mejora

### 10.1 Mejora continua · Parcial

**Verificación: CONFIRMADO.** Los acuerdos crean tareas, pero no hay registro de oportunidades. **Cambio:** C-13 y C-03. **Quién:** producto.

### 10.2 No conformidad y acción correctiva · Parcial

**Verificación: CONFIRMADO.** `ai_incidents` tiene causa raíz y acciones como tareas. No hay no conformidades sin incidente, búsqueda de casos similares ni verificación de eficacia. **Cambio:** C-13. **Quién:** producto. **Ambas normas:** arts. 20 y 73.

## 9. ISO/IEC 42001 · Anexo A, Controles

Sin cambios: A.3.2, A.5.2 a A.5.5, A.8.4 y A.9.4, donde el informe no señala nada.

| Control | Verificación | Cambio |
|---|---|---|
| A.2.2, A.2.3, A.2.4 Política | **CONFIRMADO.** Solo figuran en la Declaración | C-05 |
| A.3.3 Inquietudes | **CONFIRMADO.** Los incidentes se registran con sesión iniciada | C-19 |
| A.4.2 Documentación de recursos | **CONFIRMADO.** La ficha no distingue etapas del ciclo de vida | C-23 |
| A.4.3 Recursos de datos | **CONFIRMADO.** `data_sources` es una lista y `training_data_doc`, un estado | C-21 |
| A.4.4 Herramientas | **CONFIRMADO.** Hay `frameworks` y `mlops_integration`; no herramientas de desarrollo y evaluación | C-23 |
| A.4.5 Sistema y computación | **CONFIRMADO.** Hay entornos activos; no cómputo ni alojamiento | C-23 |
| A.4.6 Recursos humanos | **CONFIRMADO.** Equipo y responsables; no perfiles necesarios | C-17 |
| A.6.1.2 Objetivos de desarrollo | **CONFIRMADO** | C-11 |
| A.6.1.3 Procesos de desarrollo | **CONFIRMADO** | C-25 |
| A.6.2.2 Requisitos | **CONFIRMADO**, también la cita errónea del MFA | C-24, C-27 |
| A.6.2.3 y A.6.2.7 Diseño y documentación técnica | **CONFIRMADO.** `documentApplicability` devuelve «no aplica» para el Anexo IV fuera de alto riesgo | C-23 |
| A.6.2.4 Verificación y validación | **CONFIRMADO.** Solo `has_adversarial_test`; «Deriva y equidad» está marcado como no disponible | C-24 |
| A.6.2.5 Despliegue | **CONFIRMADO.** `deploymentPlanApplies` exige alto riesgo y papel de responsable del despliegue. El aviso al pasar a producción **EXISTE** | C-22, C-26, C-30 |
| A.6.2.6 Operación | **CONFIRMADO.** Fuera de alto riesgo, la vigilancia está disponible y es opcional | C-22 |
| A.6.2.8 Registros de eventos | **CONFIRMADO.** `logs-card.tsx:53` oculta la tarjeta si no aplica el art. 26.6 | C-22, C-26 |
| A.7.2, A.7.3, A.7.5, A.7.6 Datos | **CONFIRMADO.** No hay registro de conjuntos de datos; «Linaje de datos y modelos» está marcado como no disponible | C-21 |
| A.7.4 Calidad de los datos | **CONFIRMADO para entrenamiento; para datos de entrada EXISTE** (`system_input_data`) | C-21 |
| A.8.2 Información para usuarios | **CONFIRMADO.** No hay plantilla de instrucciones de uso | C-23 |
| A.8.3 Notificación externa | **CONFIRMADO.** `has_complaint_mechanism` es una casilla | C-19 |
| A.8.5 Información a partes interesadas | **CONFIRMADO** | C-18 |
| A.9.2 Procesos de uso responsable | **CONFIRMADO** | C-25 |
| A.9.3 Objetivos de uso responsable | **CONFIRMADO** | C-11 |
| A.10.2 Responsabilidades | **CONFIRMADO.** El papel propio existe; el reparto con terceros, no | C-20 |
| A.10.3 Proveedores | **CONFIRMADO.** No hay tabla de proveedores | C-20 |
| A.10.4 Clientes | **CONFIRMADO** | C-20 |


## 10. RIA · Obligaciones por bloque

Sin cambios, porque el informe no señala nada: arts. 3, 14, 25.1, 26.2, 26.4, 26.6, 26.9 y 26.12.

### Ámbito, alfabetización y prácticas prohibidas

| Obligación | Verificación | Cambio |
|---|---|---|
| Art. 2 Exclusiones | **EXISTE** el efecto: el motor marca «Fuera del ámbito» y no asigna obligaciones (`lib/ai-act/rules.ts`, `obligations.ts`). **CONFIRMADO** que falta el apartado 13 | C-33 |
| Art. 4 Alfabetización | **CONFIRMADO**, también la redacción anterior en el catálogo | C-17, C-32 |
| Art. 4 bis Categorías especiales | **CONFIRMADO** | C-44 |
| Art. 5 Prácticas prohibidas | **CONFIRMADO** que faltan b bis y b ter. **EXISTE** el bloqueo: no se puede pasar a Producción ni a Piloto, y se abre la tarea «Cesar el uso» | C-32 |

### Clasificación, papeles y calendario

| Obligación | Verificación | Cambio |
|---|---|---|
| Art. 6.1 Anexo I | **EXISTE en parte:** se eligen entre 19 categorías de producto, con su sección A o B. No se indica el acto concreto. **CONFIRMADO** que faltan las precisiones del Ómnibus | C-33 |
| Art. 6.2 Anexo III | **CONFIRMADO** el bloqueo de la reconciliación, con causa localizada | C-31 |
| Arts. 6.3 y 6.4 Excepción | **EXISTE** el registro que la acompaña: ver art. 49.2 | Ninguno propio |
| Arts. 25.2 a 25.4 Cadena de valor | **CONFIRMADO** | C-20, C-33 |
| Arts. 111 y 113 Calendario | **CONFIRMADO.** Hay una columna `applies_from` en el catálogo, creada sin fechas a la espera de revisión jurídica. Ni el motor ni los gaps la leen | C-34 |

### Requisitos de los sistemas de alto riesgo

| Obligación | Verificación | Cambio |
|---|---|---|
| Art. 8 Cumplimiento | **CONFIRMADO.** No se relaciona con el estado de los arts. 9 a 15 | C-35 |
| Art. 9 Riesgos | **CONFIRMADO** que faltan las pruebas de 9.6 a 9.8 | C-24 |
| Art. 10 Datos | **CONFIRMADO** | C-21 |
| Art. 11 Documentación técnica | **CONFIRMADO.** El formulario para pymes depende de la Comisión | C-49 |
| Art. 12 Registros | **CONFIRMADO.** `has_logging` es un estado, sin eventos | C-37 |
| Art. 13 Información | **CONFIRMADO.** IV.1.h es texto libre | C-23 |
| Art. 15 Precisión y ciberseguridad | **CONFIRMADO** | C-24 |

### Proveedores, importadores y distribuidores

| Obligación | Verificación | Cambio |
|---|---|---|
| Art. 16 Proveedores | **CONFIRMADO** | C-35 |
| Art. 17 Gestión de la calidad | **CONFIRMADO.** Sin relación con el módulo ISO | C-09, C-25 |
| Art. 18 Conservación | **CONFIRMADO** | C-48 |
| Art. 19 Registros del proveedor | **CONFIRMADO.** La tarjeta de logs exige el papel de responsable del despliegue | C-37 |
| Art. 20 Medidas correctoras | **CONFIRMADO.** `external_notices` no admite como destinatarios al responsable del despliegue ni al representante | C-36 |
| Art. 21 Autoridades | **CONFIRMADO.** La pantalla cita solo el art. 26.12 | C-45 |
| Arts. 22, 23 y 24 Representante, importador y distribuidor | **CONFIRMADO.** El motor asigna la obligación por papel; no hay comprobaciones | C-38 |

### Responsable del despliegue

| Obligación | Verificación | Cambio |
|---|---|---|
| Art. 26.1 Uso conforme | **CONFIRMADO** | C-22 |
| Art. 26.5 Vigilancia y suspensión | **EXISTE** el registro de avisos: destinatario, fecha, canal, referencia y evidencia (`external_notices`) | Ninguno |
| Arts. 26.7 y 26.11 Trabajadores y personas afectadas | **CONFIRMADO** | C-18 |
| Art. 26.8 Autoridad pública | **EXISTE.** La ficha del registro usa la sección C si la organización es organismo público y responsable del despliegue de un sistema del anexo III. Si además es proveedora, como en la prueba, prevalece la sección A | Ninguno |
| Art. 26.10 Biometría en diferido | **EXISTE** la tarea del informe anual, si la ficha marca ese uso. **CONFIRMADO** que faltan la autorización y el registro de cada uso | C-41 |
| Art. 27 FRIA | **CONFIRMADO** el texto de 27.4. No figurar como obligatoria es efecto de C-31: los supuestos editados se guardan al conciliar | C-31, C-33 |

### Conformidad y registro

| Obligación | Verificación | Cambio |
|---|---|---|
| Arts. 40 a 42, 43 y 44, 47 y 48 | **CONFIRMADO.** IV.7 e IV.8 son texto libre; `cert_status` es un desplegable | C-35 |
| Art. 49.1 Registro, sección A | **CONFIRMADO** el error del domicilio, con causa localizada | C-47 |
| Art. 49.2 Registro, sección B | **EXISTE.** La ficha cambia a la sección B con la excepción válida y el papel de proveedor. **CONFIRMADO** que conserva los puntos 7 y 9 | C-33 |

### Transparencia

| Obligación | Verificación | Cambio |
|---|---|---|
| Art. 50.1 Interacción | **CONFIRMADO** que falta la constancia. Las reglas actuales solo asignan 50.1 al proveedor; que figure en otro papel puede ser un dato anterior: **NO VERIFICABLE** sin la base de datos | C-39, C-46 |
| Art. 50.2 Contenido sintético | **CONFIRMADO** | C-34, C-39 |
| Arts. 50.3, 50.4 y 50.5 | **CONFIRMADO** | C-39 |

### Modelos de IA de uso general

| Obligación | Verificación | Cambio |
|---|---|---|
| Arts. 51 y 52 Riesgo sistémico | **CONFIRMADO** que falta la notificación | C-40 |
| Art. 53 Proveedores de modelos | **CONFIRMADO.** La ficha del modelo sigue el anexo XII, sin derechos de autor ni resumen de contenidos. No se pudo abrir por C-31 | C-31, C-40 |
| Art. 54 Representantes | **CONFIRMADO** | C-38 |
| Art. 55 Riesgo sistémico | **CONFIRMADO** | C-40 |

### Vigilancia, incidentes, pruebas y derechos

| Obligación | Verificación | Cambio |
|---|---|---|
| Art. 72 Poscomercialización | **CONFIRMADO.** Los 18 apartados de la plantilla son manuales | C-43 |
| Art. 73 Incidentes graves | **CONFIRMADO.** Se anota la notificación; no se genera el informe | C-43 |
| Arts. 60 y 61 Pruebas reales | **CONFIRMADO** | C-42 |
| Arts. 85, 86 y 87 Reclamación, explicación y denuncia | **CONFIRMADO** | C-19 |

## 11. Fichas de cambio

Rutas web relativas a `apps/web/`; las de pantallas, a `apps/web/app/(app)/`. Todas las tablas nuevas llevan `organization_id` y RLS con el patrón de `20261028190000_sgai_obligaciones_organizacion.sql`: leen los miembros y escriben los roles indicados.

### C-01 · Proteger la Declaración de Aplicabilidad · S · error

**Implementado el 2026-12-28**, pendiente de integrar.

- **Problema.** `updateSoAMetadata` (`plantillas/soa-iso42001/actions.ts:285`) escribe con service role sin comprobar el rol ni el estado, y **Configurar Cabecera** se muestra siempre (`header-actions.tsx:160`). Cualquier miembro, también un Lector, puede cambiar el alcance, la versión o «Aprobado por» de una Declaración aprobada. `updateSoAControl`, `bulkUpdateApplicability` y `applySoASuggestions` tampoco comprueban rol ni estado en el servidor.
- **Backend.** Exigir en las cuatro acciones los roles que ya fija la RLS (`org_admin`, `sgai_manager`, `caio`, `dpo`, `compliance_analyst`) y el estado `draft`. Dejar de aceptar `approved_by` y `approved_at` del formulario: los escribe el circuito (`lib/approvals/effects.ts`).
- **UI.** Ocultar el botón sin permiso o fuera de borrador; aprobador y fecha, solo lectura.
- **Datos y catálogo.** Sin cambios. Conviene revisar si alguna Declaración aprobada se modificó después: los cambios de cabecera no dejan registro.

### C-02 · Corregir las evidencias de §9.2 y §6.2 · S · error

> **Hecho el 2026-12-30**, con la migración `20261230090000` aplicada. Detalle en el [registro de cambios](../producto/registro-de-cambios.md).

- **Problema.** El catálogo exige «Acta de revisión por dirección» (`EVT-PRO-01`) para la auditoría interna (§9.2) y «Política de IA» (`EVT-DOC-01`) para los objetivos (§6.2). No es solo un texto: al vincular una evidencia válida de ese tipo, la aplicación **propone dar la cláusula por resuelta** (`lib/obligations/proposals.ts`).
- **Catálogo.** Migración con tipos nuevos «Programa de auditoría interna», «Informe de auditoría interna» y «Objetivos de IA», y sustitución de las dos correspondencias en `compliance.obligation_evidence_types`. `EVT-DOC-01` pasa a §5.2 con C-03.
- **Datos.** No cambiar el estado de las cláusulas ya resueltas: listarlas para que las revise una persona.


### C-03 · Completar el catálogo de cláusulas · S

> **Hecho el 2026-12-30**, sin migración: el texto de las cláusulas nuevas está en el código. Detalle en el [registro de cambios](../producto/registro-de-cambios.md).

- **Catálogo.** Migración que inserta en `compliance.obligations` las 17 que faltan: 4.1 a 4.4, 5.1 a 5.3, 6.1.1 a 6.1.3, 6.3, 7.3 a 7.5, 8.3, 8.4 y 10.1. Textos propios, sin reproducir la norma, y con sus tipos de evidencia.
- **Datos.** Sin tablas nuevas: `organization_obligations` crea las filas al abrir la pantalla.
- **Backend.** `SGAI_CLAUSES`, `SgaiFacts` y `sgaiDataProposal` (`lib/iso/management-system.ts`), `loadSgaiFacts` (`management-system-server.ts`) y `tests/sgai-iso42001.test.ts`. Propuestas posibles con datos actuales: 5.3 (hay Responsable del SGAI y comité Revisión por la Dirección), 6.1.2, 6.1.3, 8.3 y 8.4. Las demás llegan con su cambio. Siempre proponen; una persona acepta.
- **UI.** Agrupar `plantillas/sgai-iso42001` por capítulo y explicar el cambio de total.


### C-04 · Documentos de organización · M · habilitador

> **Hecho el 2026-12-30**, con la migración `20261230110000` aplicada. Incluye ya la plantilla `ai_policy` y su política de aprobación, que estaban en C-05. `aims_scope` y `aims_description` llegan con C-07 y C-09. Detalle en el [registro de cambios](../producto/registro-de-cambios.md).

- **Ya sirve.** `documents.ai_system_id` admite nulos; `composeDocument`, `generateRender` y los efectos de aprobación contemplan documentos sin sistema.
- **Lo impide.** `getOrCreateDocument` y `saveDocumentSection` piden un sistema; el índice `uq_documents_system_template` no evita dos documentos vivos de organización; la bandeja de aprobaciones no tiene enlace para ellos (`v_approval_requests.object_href`).
- **Datos.** Migración: claves `ai_policy`, `aims_scope` y `aims_description` en `document_templates_key_check`; restricción para que no lleven sistema; índice único por organización y plantilla; vista con el enlace nuevo.
- **RLS.** Hoy cualquier miembro puede insertar y actualizar en `documents`. Para estas claves, política restrictiva: `org_admin`, `sgai_manager`, `caio` y `compliance_analyst`.
- **Backend.** Extraer la lógica común de `inventario/[id]/expediente/[key]/actions.ts`. Separar las claves de organización de `TEMPLATE_KEYS`, porque `listTemplatesForSystem` mostraría estas plantillas en cada sistema, e incluirlas en la cobertura de políticas (`lib/approvals/coverage.ts`).
- **UI.** Ruta nueva `plantillas/sgai-iso42001/documentos/[key]`, enlazada desde su cláusula.

### C-05 · Política de IA · M

> **Hecho el 2026-12-31**, con la migración `20261230120000` aplicada. C-04 adelantó la plantilla, la aprobación, la pantalla y el tipo `EVT-DOC-01` del PDF. C-05 añade el PDF al aprobar, su vínculo a §5.2, las propuestas de A.2.2 a A.2.4 y el estado «Sustituida». El borrador asistido por IA queda fuera por decisión del responsable. Detalle en el [registro de cambios](../producto/registro-de-cambios.md).

- **Datos.** Plantilla `ai_policy` con vigencia de 12 meses: propósito, principios, compromisos, marco para los objetivos, relación con otras políticas (A.2.3) y revisión (A.2.4).
- **Aprobación.** Política por defecto según DP-01: consulta al Comité de IA y aprobación del rol Directivo. Hay que actualizar `seed_default_approval_policies` partiendo de su última versión (`20261028160000`) y sembrar las organizaciones existentes como hizo esa migración.
- **Backend.** Al aprobarse, generar el PDF como evidencia `EVT-DOC-01` (`lib/evidences/catalog-type.ts`), vincularlo a §5.2 y proponer A.2.2 a A.2.4 en la Declaración. `lib/soa/proposals.ts` solo propone con sistemas vinculados: necesita una regla de organización. La caducidad usa el cron `evidence-expiry`.
- **IA.** Si se ofrece un borrador asistido, se guarda como borrador editable y nunca se envía solo.
- **UI.** Pantalla de C-04; actualizar el texto de `approval-map.ts`.

### C-06 · Contexto y partes interesadas · M

> **Hecho el 2026-12-31**, con la migración `20261231090000` aplicada. Decisiones del responsable: se cierra con motivo y no se borra; la revisión por la dirección conserva los recuentos anteriores debajo de los cambios; revisión cada 12 meses sin tarea automática; sin flujo de aprobación propio. Detalle en el [registro de cambios](../producto/registro-de-cambios.md).

- **Datos.** `organization_context_issues` (externa o interna, categoría, descripción, efecto, responsable, estado, fecha de revisión), `organization_interested_parties` (nombre, tipo, interna o externa) y `organization_interested_party_requirements` (requisito, origen, si se aborda en el sistema de gestión, cómo o por qué no). El cambio climático es una valoración obligatoria: pertinente o no, con justificación.
- **RLS.** Escriben `org_admin`, `sgai_manager`, `caio` y `compliance_analyst`.
- **Backend.** Acciones con `logAuditEvent`. Sustituir los datos de `cuestiones` y `partes_interesadas` en `lib/iso/management-review*.ts` por los cambios desde la revisión anterior, lo que cierra la observación de 9.3. Propuestas de §4.1 y §4.2.
- **UI.** Ruta nueva `plantillas/sgai-iso42001/contexto`, con pestañas **Cuestiones** y **Partes interesadas**. Valores iniciales sugeridos desde el perfil regulatorio, que una persona confirma.

### C-07 · Documento de alcance · S

> **Hecho el 2026-12-31**, con la migración `20261231100000` aplicada. Decisiones del responsable: aprueba la Revisión por la Dirección, con un Directivo como respaldo; los datos que pone la aplicación se fijan al enviar a aprobación; §4.3 se propone solo con el documento vigente y los mismos sistemas; el texto de alcance de la Declaración se conserva como resumen. Detalle en el [registro de cambios](../producto/registro-de-cambios.md).

- **Datos.** Plantilla `aims_scope`: límites, unidades, ubicaciones, papeles frente a la IA, exclusiones justificadas, y cuestiones y partes consideradas (de C-06). Aprueba Revisión por la Dirección.
- **Backend.** La lista de sistemas se deriva de `scope_system_tags`, que sigue siendo la única fuente: la usan los indicadores y la Declaración. El texto de `scope` actual se ofrece como punto de partida. Propuesta de §4.3.
- **UI.** Pantalla de C-04; la cabecera de la Declaración enlaza el documento vigente.

### C-08 · Compromiso de la dirección · S

- **Backend.** Dos puntos nuevos en `MANAGEMENT_REVIEW_INPUTS`: recursos del sistema de gestión, y comunicación de su importancia. No son entradas de §9.3.2, así que no se rotulan como tales. `refreshManagementReviewAgenda` debe añadirlos a las sesiones ya convocadas. Generalizar `linkReviewMinutesToClause` para vincular el acta también a §5.1. Ampliar `tests/revision-direccion.test.ts`.
- **Datos y UI.** Sin tablas ni pantallas nuevas: los puntos aparecen en la sesión.
- **También cubre** parte de 7.1 (recursos).
- **Hecho (2026-12-30), sin migración.** El acta se vincula a §5.1 y §7.1 solo si su punto tiene notas o un acuerdo; si no, avisa al cerrar. No propone «Resuelta» en ninguna de las dos. Detalle en el [registro de cambios](../producto/registro-de-cambios.md).

### C-09 · Descripción del sistema de gestión · S

- **Datos.** Plantilla `aims_description`: procesos, entradas y salidas, responsables e interacción. Aprueba el Responsable del SGAI.
- **Backend.** Derivar de la aplicación los comités, las funciones designadas y las políticas de aprobación; el resto se redacta. Propuesta de §4.4.
- **Ambas normas.** Un bloque opcional para proveedores de alto riesgo recogería lo propio del art. 17 del RIA. Normativa define los aspectos del art. 17.1 que faltan. Con el documento aprobado, propone esa obligación.
- **Hecho el 2026-12-31**, con la migración `20261231110000` aplicada. El bloque lleva los trece aspectos del art. 17.1; normativa debe validarlos. Detalle en el [registro de cambios](../producto/registro-de-cambios.md).

### C-10 · Comunicación y acuse de lectura · M

- **Datos.** `document_distributions` (documento y versión, destinatarios, canal, fecha, plazo) y `document_acknowledgements` (perfil y fecha, único por distribución y persona).
- **RLS.** Cada persona crea solo su acuse; nadie lo edita ni lo borra. Distribuyen `org_admin`, `sgai_manager` y `caio`.
- **Backend.** Reutilizar notificaciones y tareas. Una versión nueva pide un acuse nuevo. Informe en PDF como evidencia.
- **UI.** Panel **Difusión** en el documento, con porcentaje de lectura, y aviso al destinatario.
- **También cubre** 7.3 y la parte de 7.4 que se refiere a la política.

### C-11 · Objetivos e indicadores · M

- **Cubre.** 6.2, 9.1, A.6.1.2 y A.9.3.
- **Datos.** `management_indicators` (qué se mide, método, fuente, frecuencia, quién mide y quién analiza), `management_indicator_measurements` y `ai_objectives` (ámbito: sistema de gestión, desarrollo responsable o uso responsable; sistema opcional; indicador, meta, recursos, responsable, plazo y estado).
- **RLS.** Escriben `org_admin`, `sgai_manager`, `caio` y `compliance_analyst`. Las mediciones no se editan: se corrigen con otra.
- **Backend.** Ofrecer como fuente los datos que ya calcula `loadSgaiFacts`. Los indicadores de funcionamiento de cada sistema se quedan en `system_monitoring_plan`. Tarea al vencer una medición, en el cron `reevaluation-triggers`. Datos para el punto de seguimiento de la revisión por la dirección.
- **UI.** `plantillas/sgai-iso42001/objetivos`; los de un sistema, también en su pestaña ISO 42001.
- **Catálogo.** Propuestas de §6.2 y §9.1.

### C-12 · Auditoría interna · M

- **Cubre.** 9.2.
- **Datos.** `internal_audit_programs` (periodo, alcance, criterios), `internal_audits` (fecha, auditor interno o externo, cláusulas y controles, estado, informe) e `internal_audit_findings` (tipo, cláusula o control, evidencia, no conformidad vinculada).
- **RLS.** Escriben `sgai_manager` y, en sus auditorías, `auditor`. Hoy el Auditor no escribe en el sistema de gestión: el permiso se limita a estas tablas.
- **Backend.** Aviso si el auditor es responsable de lo auditado, ampliando `auditorConflictWarning` (`lib/governance/functions.ts`). Informe en PDF como evidencia. El punto de auditorías de la revisión por la dirección pasa a usar resultados, no solo el estado de la cláusula.
- **UI.** `plantillas/sgai-iso42001/auditorias`.
- **Catálogo.** Propuesta de §9.2 con una auditoría cerrada en el periodo del programa.

### C-13 · No conformidades y mejora · M

- **Cubre.** 10.1 y 10.2; comparte tema con los arts. 20 y 73.
- **Datos.** `nonconformities` (origen: auditoría, incidente, revisión del funcionamiento, inquietud u otro; descripción, corrección, causa raíz, casos similares, y verificación de eficacia con fecha, persona y resultado) e `improvement_opportunities`.
- **RLS.** Escriben `org_admin`, `sgai_manager` y `compliance_analyst`.
- **Backend.** Las acciones son tareas, como en los incidentes, con orígenes nuevos en `tasks_source_type_check`. No se cierra sin verificar la eficacia, y la verifica alguien distinto de quien ejecutó la acción. Desde un incidente o una revisión «No conforme» se abre una no conformidad enlazada, sin copiar datos.
- **UI.** `plantillas/sgai-iso42001/mejora`, con pestañas **No conformidades** y **Oportunidades**.
- **Catálogo.** Propuestas de §10.1 y §10.2.

### C-14 · Cambios y recursos del sistema de gestión · M

- **Cubre.** 6.3 y 7.1.
- **Datos.** `management_system_changes` (motivo, consecuencias, recursos, responsables, plazo, estado y acuerdo de comité de origen) y `management_system_resources` (personas, presupuesto o herramientas; necesario, disponible y déficit).
- **RLS.** Escriben `org_admin`, `sgai_manager` y `caio`.
- **Backend.** Crear un cambio desde un acuerdo de la revisión por la dirección. Los déficits alimentan el punto de recursos de C-08.
- **UI.** `plantillas/sgai-iso42001/cambios-y-recursos`.
- **Catálogo.** Propuestas de §6.3 y §7.1.

### C-15 · Criterios de riesgo y riesgos del sistema de gestión · M

- **Cubre.** 6.1.1; comparte tema con el art. 9.
- **Datos.** Plantilla de organización `risk_criteria` y tabla `management_system_risks` (riesgo u oportunidad, cuestión o parte interesada de origen, valoración, acción, responsable y revisión).
- **RLS.** Escriben `org_admin`, `sgai_manager` y `risk_analyst`.
- **Backend.** Las zonas, los niveles y las cadencias del documento se derivan de las reglas del código, para que no puedan contradecirlas. El apetito se aplica según D-5. Aprueba Revisión por la Dirección.
- **UI.** Documento en la pantalla de C-04; registro en `plantillas/sgai-iso42001/riesgos`.
- **Catálogo.** Propuesta de §6.1.1.

### C-16 · Comparar el plan de tratamiento con el anexo A · S

- **Cubre.** 6.1.3.
- **Backend.** Cargar `control_template_soa_controls` en `lib/fmea/treatment-plan.ts` y añadir un resumen: qué controles del anexo A cubre el plan y cuáles, aplicables en la Declaración, no cubre.
- **UI.** Etiqueta «Anexo A» en cada control (`action-detail-panel.tsx`) y tabla en el resumen del plan. Para un control propio, selector del control equivalente.
- **Datos.** Columna opcional en `treatment_actions` para ese selector. **Catálogo.** Sin cambios.
- **Hecho (2026-12-30).** El equivalente se guarda en `controls.soa_control_codes`, no en `treatment_actions`: es un dato del control. Además, conclusión opcional, comparación guardada al enviar el plan y propuesta de «Implantado» en la Declaración desde los controles propios.

### C-17 · Competencias y plan de formación · M

- **Cubre.** 7.2, A.4.6 y parte del art. 4.
- **Datos.** `competence_profiles` (por rol, función o sistema), `training_plan_items`, `external_learners` para personas sin usuario, y ampliación de `member_trainings`: tipo general, persona sin usuario y evaluación de eficacia.
- **RLS.** Escriben `org_admin` y `sgai_manager`. `external_learners` contiene datos personales: lectura limitada a esos roles y al DPO.
- **Backend.** Comparar lo requerido con lo acreditado, reutilizando `trainingStatus` (`lib/governance/oversight.ts`).
- **UI.** Pestaña **Competencias** en **Usuarios**; perfiles por sistema en su ficha.
- **Catálogo.** La propuesta de §7.2 pasa a exigir los perfiles cubiertos.

### C-18 · Plan de comunicación · L

- **Cubre.** 7.4, A.8.5 y la constancia de los arts. 26.7, 26.11 y 50.
- **Datos.** `communication_plan_items` (qué, a quién, cuándo, cómo, quién; parte interesada; sistema y obligación opcionales) y `communication_records` (fecha, destinatarios, canal, evidencia).
- **RLS.** Escriben `org_admin`, `sgai_manager` y `compliance_analyst`; el Responsable del sistema, en los suyos.
- **Backend.** Un registro con evidencia válida propone resolver la obligación del RIA vinculada. El motor sigue decidiendo qué obligaciones aplican. `external_notices` se mantiene para incidentes y suspensiones, y se muestra en la misma vista.
- **UI.** `plantillas/sgai-iso42001/comunicacion` y sección en la ficha del sistema.
- **Catálogo.** Propuesta de §7.4.


### C-19 · Canal de inquietudes y reclamaciones · L

- **Cubre.** A.3.3, A.8.3 y los arts. 85 a 87. Incluye solicitudes de explicación (art. 86), con su respuesta, y el enlace al canal de denuncias de la organización (art. 87).
- **Datos.** `concern_channels` (por organización, con dirección pública revocable), `concerns` (tipo, sistema opcional, contenido, contacto opcional, estado, plazo, resultado) y `concern_messages`.
- **RLS.** Excepción al patrón: **no leen todos los miembros**, solo quienes gestionan el caso. La entrada pública pasa por el servidor, nunca por acceso anónimo a la tabla.
- **Backend.** Límite de envíos, código de seguimiento para quien no se identifica y auditoría de accesos sin el contenido. Desde un caso se abre un incidente o una no conformidad.
- **UI.** Página pública por organización y bandeja interna propia, fuera de **Incidentes** por confidencialidad.
- **Catálogo.** Propuestas de A.3.3 y A.8.3 en la Declaración.
- **Quién.** Producto; la gestión de los casos puede ser un servicio. Si se usa como canal de denuncias, revisar la Ley 2/2023 **[VERIFICAR]**.

### C-20 · Proveedores, clientes y responsabilidades · L

- **Cubre.** 8.1, A.10.2 a A.10.4 y el tema de los arts. 22 a 25.
- **Datos.** `third_parties` (proveedor, cliente, socio, importador o distribuidor), `third_party_systems` (papel y reparto de responsabilidades), `third_party_assessments` (selección y seguimiento, con caducidad), `third_party_agreements` (contrato y evidencia; acuerdo del art. 25.4) y `third_party_requirements` para los clientes.
- **RLS.** Escriben `org_admin`, `sgai_manager` y `compliance_analyst`; el Responsable del sistema vincula los suyos.
- **Backend.** Proponer terceros a partir de `external_provider` y `critical_providers`; una persona confirma y une duplicados. No borrar esas columnas hasta terminar la migración: las usan expedientes e informes. Tarea al vencer una evaluación.
- **UI.** Entrada **Terceros** en el menú **Sistemas**; la tarjeta de dependencias de la ficha se alimenta del registro.
- **Catálogo.** Propuestas de A.10.2 a A.10.4 en la Declaración.

### C-21 · Datos de desarrollo · L

- **Cubre.** A.4.3, A.7.2 a A.7.6 y parte del art. 10.
- **Datos.** `datasets` (origen, cómo y de quién se obtiene, derechos de uso, datos personales, procedencia, requisitos y medición de calidad, preparación, examen de sesgos, versión) y `system_datasets` (uso: entrenamiento, validación, prueba o mejora).
- **RLS.** Escriben `org_admin`, `sgai_manager` y el Responsable del sistema en los suyos.
- **Backend.** Derivar de aquí el apartado IV.2.d del Anexo IV (`lib/documents/compose.ts`). Los datos de entrada siguen en `system_input_data`. El registro es declarativo y no depende del módulo de linaje, que podrá completarlo por la API de ingesta.
- **UI.** Sección **Datos de desarrollo** en la ficha, solo si la organización desarrolla o ajusta el sistema.
- **Catálogo.** Propuestas de A.7.2 a A.7.6 en la Declaración.

### C-22 · Controles operativos fuera de alto riesgo · M

- **Cubre.** A.6.2.5, A.6.2.6, A.6.2.8 y el art. 26.1: medidas técnicas y organizativas para usar el sistema según las instrucciones, como texto con evidencia en el plan de despliegue.
- **Problema.** `deploymentPlanApplies` decide a la vez el plan de despliegue, los logs y si la vigilancia es obligatoria, solo con criterios del RIA.
- **Backend.** Separar el origen de la exigencia: RIA, ISO u opcional. La ISO depende de D-4 y **no crea obligaciones del RIA** ni cambia la clasificación. Plan de despliegue con una lista común (requisitos, pruebas, aprobación, vuelta atrás, información a usuarios) y los puntos del art. 26 solo cuando corresponda. El mínimo de 6 meses de los logs es del art. 26.6: por ISO, plazo justificado por la organización.
- **Datos y RLS.** Tabla `system_deployment_checks` para los puntos comunes, con los permisos de la ficha del sistema. Las de logs y vigilancia ya sirven.
- **UI.** Mostrar la tarjeta de logs y el plan con su motivo: «Exigido por el RIA» o «Exigido por la Declaración».
- **Archivos.** `lib/evaluation-status/{deployment,load}.ts`, `inventario/[id]/{deployment-card,logs-card}.tsx`, `logs-actions.ts`, `operacion/*` y `tests/plan-despliegue.test.ts`.

### C-23 · Documentación técnica y recursos · M

- **Cubre.** A.4.2, A.4.4, A.4.5, A.6.2.3, A.6.2.7, A.8.2 y la plantilla del art. 13.3.
- **Backend.** Permitir redactar el Anexo IV como buena práctica en sistemas propios fuera de alto riesgo, con el mecanismo `voluntary` que ya usa la FRIA (`lib/documents/applicability.ts`). Debe decir que no lo exige el RIA.
- **Datos.** Plantilla nueva `instructions_for_use`, con su política de aprobación, y columnas en la ficha para herramientas de desarrollo y evaluación, cómputo, alojamiento e infraestructura.
- **UI.** Vista de recursos por etapa en la ficha técnica; campos en `components/inventory/SystemWizard.jsx`.
- **RLS y catálogo.** RLS actual. La plantilla genera evidencia `EVT-DOC-04` «Instrucciones de uso».

### C-24 · Requisitos, pruebas y aceptación · M

- **Cubre.** A.6.2.2, A.6.2.4, arts. 9.6 a 9.8 y parte del art. 15 (niveles de precisión y su seguimiento).
- **Datos.** `system_requirements` (funcional, rendimiento, seguridad o equidad; criterio de aceptación) y `system_validation_runs` (versión del sistema, método, métrica, resultado, aceptación, evidencia).
- **RLS.** Escriben `org_admin`, `sgai_manager` y el Responsable del sistema en los suyos. Las pruebas registradas no se editan.
- **Backend.** Alimentar el apartado IV.2.g. Una prueba no aceptada aparece en el plan de despliegue de C-22.
- **UI.** Sección **Requisitos y pruebas** en la ficha. Las pruebas para elegir medidas de riesgo (art. 9.6 a 9.8) se registran aquí, enlazadas con la acción del plan de tratamiento.
- **Catálogo.** Propuestas de A.6.2.2 y A.6.2.4 en la Declaración.

### C-25 · Procedimientos · S

- **Cubre.** 7.5, A.6.1.3 y A.9.2.
- **Datos.** Plantillas de organización `responsible_development` y `responsible_use`, sobre C-04. Para otros procedimientos, una plantilla genérica que admita varios documentos: el índice único de C-04 debe exceptuarla.
- **Backend.** Al aprobarse, proponer A.6.1.3 y A.9.2 con la regla de organización de C-05. Aprueba el Responsable del SGAI. RLS, la de C-04.
- **UI.** Lista de documentos en `plantillas/sgai-iso42001/documentos`.
- **Quién.** Producto para el ciclo; la redacción puede ser consultoría.
- **Hecho el 2026-12-31**, con la migración `20261231120000`, pendiente de aplicar. Los procedimientos propios se distinguen por una serie, y pueden descartarse en borrador y retirarse. Normativa debe revisar las plantillas y el texto de partida. Detalle en el [registro de cambios](../producto/registro-de-cambios.md).

### C-26 · Nombres de los controles del anexo A · S

- **Cambio.** En `lib/templates/iso42001-catalog.ts`: A.2.3 «Alineamiento», A.3.3 «Notificación de inquietudes», A.6.2.5 «Despliegue», A.6.2.8 «Grabación de los registros de eventos» y A.8.3 «Notificación externa». Son los términos que da el informe; el título completo y los demás controles se contrastan con la UNE **[VERIFICAR]**.
- **Alcance.** Sin migración: los datos se guardan por código. `docs/producto/correspondencia-controles-anexo-a.md` también usa los nombres antiguos. Los PDF ya emitidos no cambian.
- **Hecho (2026-12-30), sin migración.** Sigue pendiente contrastar los títulos completos con la UNE. Detalle en el [registro de cambios](../producto/registro-de-cambios.md).

### C-27 · Citas normativas erróneas · S

- **MFA** (`ajustes/tabs/seguridad.tsx:92`). Quitar A.6.2.2 y citar 7.5.3, como sugiere el informe.
- **Reclamaciones** (`components/inventory/SystemWizard.jsx:1165` y `1168`). Quitar el art. 13 y la afirmación de que el mecanismo es «obligatorio» para todo sistema que afecta a personas. Qué artículo citar, por ejemplo el 86, queda **[VERIFICAR]** por normativa; mientras, texto sin cita.
- **DPO** (`SystemWizard.jsx:1049` y `1052`). Quitar el art. 26 del RIA como fundamento de una revisión obligatoria del DPO.
- **Registros** (`SystemWizard.jsx:1006`). El art. 12 se refiere a sistemas de alto riesgo, no a todo sistema que afecta a personas.
- **Explicabilidad** (`SystemWizard.jsx:1020` y `1023`). Cita el art. 13 con un sentido parecido. No está en el informe: normativa debe confirmarlo **[VERIFICAR]**.
- **Hecho (2026-12-30), sin migración.** Reclamaciones y explicabilidad quedan como recomendación sin cita hasta que normativa indique el artículo. Se retira «Gap crítico detectado»: el formulario no crea gaps. Detalle en el [registro de cambios](../producto/registro-de-cambios.md).

### C-28 · Tarjeta de dependencias externas · S

- **Problema.** `inventario/[id]/system-detail-client.tsx:4216` muestra «Sin proveedor externo» e «Interno» si falta `external_provider`, sin mirar `provider_origin`.
- **Cambio.** Con origen distinto de interno y sin nombre, mostrar «Proveedor sin indicar» y enlazar a la edición. C-20 sustituirá el dato.
- **Hecho (2026-12-30), sin migración.** Los sistemas Open Source mantienen «Sin proveedor externo», porque la edición no les pide proveedor. Detalle en el [registro de cambios](../producto/registro-de-cambios.md).

### C-29 · Marca CompaaS IA · S

**Implementado el 2026-12-29**, pendiente de integrar. Sin constante única: un test impide que vuelva la marca anterior.

- **Problema.** Está más extendido de lo que dice el informe: también sale en correos (`lib/notifications/email.ts`), avisos a canales (`lib/channels/send.ts`), vista de impresión de la Declaración (`soa-print-view.tsx`), exportación FMEA, descripción de evidencias (`lib/documents/render.ts`), inicio de sesión, asistente y sus instrucciones (`services/agents`).
- **Cambio.** Constante única de marca para los textos visibles.
- **No tocar** las cabeceras `X-Fluxion-*` de los webhooks, porque romperían integraciones, ni los nombres de código, esquema y dominios.

### C-30 · Confirmar antes de pasar a producción · S

**Implementado el 2026-12-29**, pendiente de integrar. No se pide al pasar a Piloto (decisión del responsable).

- **Situación.** `SystemWizard.jsx:1320` muestra un aviso con lo que falta, pero después de guardar. No bloquear es una decisión del responsable (B18b). NO VERIFICABLE por qué no se vio en la revisión.
- **Cambio.** Pedir confirmación y motivo **antes** de guardar, y anotarlos en el historial. Mantiene la decisión de no bloquear. Validarlo también en el servidor (`inventario/nuevo/actions.ts` e `inventario/[id]/editar/actions.ts`).

### C-31 · Desbloquear la reconciliación de la clasificación · S · error

**Implementado el 2026-12-28**, pendiente de integrar.

- **Causa.** `ReconciliationPanel` solo se muestra si hay `pendingEventId` (`inventario/[id]/system-detail-client.tsx:2799`). Ese valor se asigna al clasificar desde la ficha, pero no al cargarla con una propuesta pendiente (línea 1995). Tras editar un sistema, o al recargar la página, el panel no aparece y los botones quedan desactivados.
- **Arreglo principal.** Asignar también `pendingEventId` con el `id` que ya devuelve `getPendingReconciliation`. Añadir el botón **Resolver** junto al aviso, para poder cerrar y reabrir el panel.
- **Arreglar a la vez, porque el desbloqueo lo expone:**
  - **Código de la obligación.** `reconcile` (`services/agents/fluxion_agents/routes/classification.py`) inserta las obligaciones sin `obligation_code`; la clasificación inicial sí lo pone. El plan de despliegue las busca por ese campo y no las encuentra, y al editarlas se crea un duplicado.
  - **Permisos.** Ni la ruta web ni el servicio comprueban el rol: cualquier miembro puede conciliar. Aplicar D-9 en los dos.
  - **Exclusiones.** El panel permite excluir una obligación con una nota, sin la aprobación que DP-07 pide para excluirla desde la ficha. Debe usar la misma regla.
- **Datos.** Migración que copia `obligation_key` en `obligation_code` cuando falta, y lista de duplicados para que los revise una persona. Después, índice único de obligaciones activas por sistema y código.
- **RLS y catálogo.** Sin cambios: el servicio usa service role, así que el control va en código.

### C-32 · Prácticas prohibidas nuevas y art. 4 · M · urgente

**Adelantado el 2026-12-28, pendiente de integrar:** el mecanismo para volver a preguntar (`lib/ai-act/practices.ts`). No tiene efecto hasta que se incorpore una práctica al catálogo. **Falta**, a la espera de la ficha de normativa (D-7): las dos prácticas, sus excepciones y fechas, el texto de la pregunta, los textos de los arts. 4 y 5 y la subida de `AIACT_RULES_VERSION`.

- **Motor.** Añadir b bis y b ter a `ProhibitedPractice` (`lib/ai-act/types.ts`), `PROHIBITED_PRACTICES` (`catalog.ts`) y, si tienen excepciones, a `PRACTICES_WITH_EXCEPTION`. Supuestos y excepciones, con la ficha de normativa (D-7) **[VERIFICAR]**.
- **Respuestas anteriores.** «Ninguna de las anteriores» se contestó sin ver las dos opciones nuevas, y el principio del motor es que sin respuesta no es «no». Hay que pedir la confirmación de esas dos prácticas antes de dar por buena la clasificación.
- **Efecto en clientes.** Subir `AIACT_RULES_VERSION` abre «Reglas de clasificación actualizadas» en todos los sistemas ya clasificados. Es lo correcto, pero necesita C-31 y un aviso previo.
- **UI.** `lib/preliminary-questionnaire/{schema,to-aiact,to-wizard}.ts`, que alimentan el cuestionario y la ficha.
- **Catálogo.** Migración con los textos de los arts. 4 y 5. Revisar también las instrucciones de `services/agents`, que no deciden, pero citan las prácticas.
- **Datos y RLS.** Sin tablas nuevas: los supuestos van en `aiact_inputs`.
- **Tests.** `tests/ai-act-motor.test.ts` y `tests/cuestionario-clasificacion.test.ts`.

### C-33 · Resto de cambios del Ómnibus · M

- **Motor.** Art. 2.13, art. 6 apartados 1 bis a 1 quater y cambios del art. 25.2, con la ficha de normativa **[VERIFICAR]**.
- **Catálogo.** Obligación del art. 4 bis y textos del art. 25. Si cambia qué obligaciones se asignan, hay que cambiar a la vez `lib/ai-act/obligations.ts` y la vista `compliance.v_system_obligations`, que replican la misma lógica.
- **Documentos.** Versión nueva de la FRIA, para que 27.4 permita remitirse a la DPIA o incluir sus secciones, y de la ficha del registro UE, sin los puntos 7 y 9 de la sección B. Una plantilla publicada no se edita: los documentos aprobados conservan su versión.
- **UI.** Preguntas nuevas en el cuestionario y en la ficha; acto concreto del anexo I junto a la categoría de producto.
- **RLS.** Sin cambios.

### C-34 · Calendario de aplicación · M

- **Datos.** Una fecha por obligación no basta: el alto riesgo se aplica el 2 de diciembre de 2027 (anexo III) o el 2 de agosto de 2028 (anexo I). Tabla `compliance.obligation_application_dates` (obligación, vía de clasificación, fecha, condición transitoria). `applies_from` queda como fecha general.
- **Motor.** Función pura que devuelve la fecha de cada obligación según la vía, la fecha de introducción en el mercado y el art. 111, incluido el plazo del art. 50.2. No cambia qué obligaciones aplican, solo desde cuándo.
- **Ficha.** `deployed_at` es la fecha de despliegue propia. Para el art. 111 hace falta también la de introducción en el mercado y si hubo cambios de diseño significativos **[VERIFICAR]**.
- **UI.** «Aplicable desde…» en obligaciones, gaps, plan de despliegue y dashboard, según D-8.
- **RLS.** Catálogo de lectura para autenticados; escribe la administración de la plataforma.

### C-35 · Evaluación de la conformidad · L

- **Cubre.** Arts. 8, 16, 40 a 44, 47 y 48.
- **Datos.** `conformity_assessments` (procedimiento, organismo notificado, resultado, certificado, vigencia, versión del sistema), `conformity_requirement_standards` (requisito y norma que lo cubre) y `ce_markings` (dónde y cómo se coloca, evidencia). En la ficha, datos de contacto del proveedor en el sistema (16.b) y accesibilidad (16.l).
- **Documentos.** Plantilla `eu_declaration` con el contenido del anexo V **[VERIFICAR]**, política de aprobación y evidencia `EVT-DOC-03`.
- **RLS.** Escriben `org_admin`, `sgai_manager` y el Responsable del sistema en los suyos.
- **Backend.** Proponer las obligaciones de los arts. 40, 43, 47 y 48 con sus registros, y la del art. 8 cuando estén resueltas las de los arts. 9 a 15. Una modificación sustancial pide una evaluación nueva, con los disparadores de reevaluación que ya existen.
- **UI.** Sección **Conformidad** en la ficha, solo para el proveedor de alto riesgo.
- **Quién.** Producto; la evaluación puede ser un servicio o de un organismo notificado.

### C-36 · Medidas correctoras y retirada · M

- **Cubre.** Art. 20; comparte tema con 10.2.
- **Datos.** `system_corrective_measures` (no conformidad de origen; tipo: corrección, retirada, desactivación o recuperación; alcance y fechas). Ampliar `external_notices` con ese origen y con los destinatarios que faltan: responsable del despliegue y representante autorizado.
- **RLS.** La de `external_notices`.
- **Backend.** Proponer los destinatarios desde el registro de terceros (C-20). No confundir con la suspensión del uso, que es del responsable del despliegue.
- **UI.** Acción en el incidente y en la ficha. La aplicación deja constancia; no envía los avisos.
- **Catálogo.** Propuesta del art. 20 con la medida cerrada y los avisos hechos.

### C-37 · Registros de eventos del proveedor · S

- **Cubre.** Arts. 12 y 19, y el contenido de A.6.2.8.
- **Datos.** Ampliar `system_log_retention` con qué eventos se registran y cómo permiten la trazabilidad.
- **Backend.** Mostrar la tarjeta también al proveedor de alto riesgo, con su fundamento (art. 19) y no el 26.6. Propuestas separadas para los arts. 12, 19 y 26.6.
- **UI y RLS.** Tarjeta y permisos actuales. **Archivos:** `lib/governance/logs.ts`, `inventario/[id]/logs-actions.ts` y `logs-card.tsx`.

### C-38 · Importador, distribuidor y representante autorizado · M

- **Cubre.** Arts. 22, 23, 24 y 54.
- **Datos.** `value_chain_checks` (papel, comprobación, resultado, evidencia, fecha). El mandato escrito y sus tareas van en `third_party_agreements` (C-20).
- **RLS.** Los permisos de C-20.
- **Backend.** Lista por papel en un módulo puro, como el plan de despliegue. Las comprobaciones salen del catálogo actual; normativa las completa **[VERIFICAR]**.
- **UI.** Tarjeta en la ficha, solo con ese papel. **Catálogo.** Propuestas de cada artículo.

### C-39 · Transparencia del art. 50 · M

- **Cubre.** Art. 50, apartados 1 a 5.
- **Datos.** `system_transparency_measures` (apartado, texto o técnica, momento, forma, accesibilidad, verificación y evidencia). En 50.4, revisión humana o control editorial.
- **RLS.** Escriben `org_admin`, `sgai_manager`, `compliance_analyst` y el Responsable del sistema en los suyos.
- **Backend.** 50.5 no es una obligación suelta: son comprobaciones de cada medida. El motor sigue decidiendo qué apartado aplica y a quién.
- **UI.** Sección **Transparencia** en la ficha, enlazada con el plan de comunicación (C-18).
- **Catálogo.** Propuesta de cada apartado con la medida verificada.

### C-40 · Modelos de IA de uso general · L · según demanda

- **Cubre.** Arts. 51 a 53 y 55.
- **Documentos.** Plantillas para la política de derechos de autor, el resumen de los contenidos de entrenamiento y la evaluación del riesgo sistémico, con sus políticas de aprobación.
- **Datos.** Reutilizar `document_notifications` para la notificación a la Comisión. Falta una fecha en que se cumple el umbral, para contar las dos semanas del art. 52.1.
- **Backend y RLS.** `lib/documents/{templates,applicability}.ts`, solo para el proveedor del modelo; las de riesgo sistémico, cuando el motor lo indica. RLS de documentos.
- **UI y catálogo.** Expediente del sistema; propuestas de los arts. 52, 53 y 55, con una entrada nueva para el 52.
- **Quién.** Producto para el expediente; las evaluaciones del modelo son trabajo especializado.

### C-41 · Biometría remota en diferido · M · según demanda

- **Cubre.** Art. 26.10. El informe anual ya existe (`lib/governance/biometric.ts`).
- **Datos.** `biometric_use_records` (referencia opaca del caso, autorización, autoridad, fechas, resultado y supresión). Sin datos de la persona buscada.
- **RLS.** Excepción al patrón: lectura solo para el Responsable del sistema, el DPO y los auditores.
- **Backend y UI.** Aviso de uso sin autorización en plazo **[VERIFICAR]**; el informe anual toma las cifras de aquí. Tarjeta en la ficha si se marca el uso en diferido.
- **Catálogo.** Propuesta de 26.10.

### C-42 · Pruebas en condiciones reales · M · según demanda

- **Cubre.** Arts. 60 y 61.
- **Datos.** `real_world_tests` (plan, periodo, registro, supervisión, estado y resultado) y `real_world_test_consents` (recuento y evidencia; sin identificar a participantes).
- **RLS.** Escriben `org_admin`, `sgai_manager` y el Responsable del sistema en los suyos.
- **Backend y UI.** Plantilla para el plan, con aprobación. Sección en la ficha en estado Piloto, con aviso si empieza sin plan aprobado.
- **Catálogo.** Entradas nuevas para los arts. 60 y 61, con su condición en el motor y en la vista.

### C-43 · Vigilancia poscomercialización e informe de incidente · M

- **Cubre.** Arts. 72 y 73.
- **Plan (art. 72).** Versión nueva de la plantilla que derive indicadores, fuentes y frecuencia de `system_monitoring_plan`. Cuando la Comisión publique su modelo, otra versión.
- **Informe (art. 73).** PDF con los datos del incidente, inicial o completo, como evidencia. La aplicación no lo envía. Añadir la Oficina de IA como destinataria, según la ficha de normativa sobre el art. 75.1 bis.
- **Archivos.** `lib/documents/compose.ts`, `incidentes/[id]/incidente-detalle.tsx`, `incidentes/actions.ts`.
- **Datos, RLS y catálogo.** Destinatario de la notificación en `ai_incidents`; permisos y obligaciones actuales.

### C-44 · Categorías especiales para detectar sesgos · S

- **Cubre.** Art. 4 bis.
- **Datos.** `dataset_special_category_uses`, vinculada a un conjunto de datos de C-21: necesidad, medidas de seguridad, acceso restringido, supresión, justificación y evidencia.
- **RLS.** Escriben el Responsable del sistema y `sgai_manager`; el DPO lee y emite dictamen.
- **Backend y UI.** Aviso si el examen de sesgos declara estos datos sin el registro completo. En la sección de datos de desarrollo.
- **Catálogo.** Obligación creada en C-33, con su propuesta.

### C-45 · Textos del catálogo y de la clasificación · S

- **Catálogo.** Migración con «modelos de IA de uso general», «Precisión, solidez y ciberseguridad», «Medidas correctoras» y «ultrasuplantaciones», y con las tildes que faltan en `20260904090000_obligaciones_ai_act.sql`. Las etiquetas copiadas en `system_obligations` y `aiact_obligations` también cambian, sin tocar estados ni eventos históricos.
- **Inglés.** Traducir los papeles en el aviso RN-R08 (`lib/ai-act/rules.ts`) y el estado anterior en `ClassificationHistorySection.tsx`, que muestra `suggested`. `ReconciliationPanel` ya tiene las etiquetas.
- **Art. 21.** Citarlo junto al 26.12 en `incidentes/requerimientos/requerimientos-client.tsx:192`, según el papel.

### C-46 · Obligaciones correctas en la vista previa · S · error

- **Causa.** «Revisar clasificación» usa `classifyAIAct` (`lib/ai-systems/scoring.ts`), con una lista fija de artículos del proveedor (`ART_HIGH`), sin papeles ni catálogo. Además, no le pasa los supuestos del RIA, así que la vista previa usa la clasificación aproximada.
- **Cambio.** Calcularla con `classifyWithCatalog` en el servidor, como la clasificación real, y quitar `ART_HIGH`. Afecta también al asistente de alta.
- **Art. 50.1 mal asignado.** Consulta que liste obligaciones activas que el motor ya no asigna, para que una persona las archive. El texto «Sin aplicación Anexo III ni Art. 50» no está en el código: viene de los datos de ese sistema.

### C-47 · Domicilio en la ficha del registro UE · S · error

- **Causa.** `registered_address` es un objeto con calle, ciudad, código postal y país, y `lib/documents/derive-eu-registry.ts:71` lo convierte a texto sin más.
- **Cambio.** Formatear la dirección y añadir un caso a `tests/registro-ue.test.ts`. Afecta a las secciones A, B y C.
- **Datos.** Buscar los PDF ya generados con «[object Object]» y emitir una versión nueva: los anteriores no se pueden modificar.

### C-48 · Plazos de conservación · S

- **Texto.** `organizacion/tabs/operaciones.tsx:127` recomienda 7 años y cita el art. 72. Debe indicar diez años para la documentación del proveedor (art. 18) y dejar de citar el 72.
- **Datos.** Si la organización es proveedora de alto riesgo, avisar cuando el plazo elegido sea menor. No cambiar el valor guardado sin confirmación.
- **Límite.** El plazo de la organización sigue siendo declarativo. Los PDF de expedientes ya tienen una retención de diez años en el almacenamiento, según el código.
- **Hecho (2026-12-30), sin migración.** El plazo por defecto sigue en 84 meses. Detalle en el [registro de cambios](../producto/registro-de-cambios.md).

### C-49 · Tamaño de la organización y pymes · S

- **Error previo.** El onboarding usa 1-50, 51-500 y más de 500; el perfil, 1-10, 11-50, 51-250 y 251-1000. El mismo valor guardado significa cosas distintas. Unificar las escalas y pedir confirmación a las organizaciones existentes.
- **Cambio.** Mostrar las simplificaciones de los arts. 11.1, 17.2, 63 y 99 como información, sin quitar obligaciones. Ser pyme depende de más datos que la plantilla **[VERIFICAR]**.
- **Formulario simplificado (art. 11).** Plantilla nueva cuando la Comisión lo publique.

### C-50 · Sistemas clasificados con el motor anterior · S

- **CONFIRMADO.** La migración del motor marcó esos sistemas como pendientes de revisar, sin crear obligaciones.
- **Cambio.** Lista en el inventario con acceso directo a completar los supuestos, y tarea para el responsable del sistema. No reclasificar en bloque sin supuestos: la vía de respaldo es aproximada.
- **Archivos.** `inventario/page.tsx`, `inventario/systems-table-client.tsx`.

## 12. Otros hallazgos del informe ISO

| Hallazgo | Verificación | Cambio |
|---|---|---|
| Catálogo con 10 cláusulas | CONFIRMADO | C-03 |
| Evidencia de 9.2 | CONFIRMADO; ocurre algo parecido en 6.2 | C-02 |
| MFA citado en A.6.2.2 | CONFIRMADO | C-27 |
| Nombres de controles | CONFIRMADO, los cinco | C-26 |
| Producción con el plan de despliegue incompleto | CONFIRMADO que no bloquea, por decisión; el aviso EXISTE | C-30 |
| Reclamaciones y art. 13 | CONFIRMADO | C-27 |
| «Sin proveedor externo» | CONFIRMADO | C-28 |
| Textos «Fluxion» | CONFIRMADO | C-29 |

## 13. Otros hallazgos del informe RIA

| Hallazgo | Verificación | Cambio |
|---|---|---|
| Reconciliación sin salida | CONFIRMADO, con causa localizada | C-31 |
| Faltan b bis y b ter | CONFIRMADO | C-32 |
| Redacción del art. 4 | CONFIRMADO | C-32 |
| Obligaciones del proveedor en «Revisar clasificación» | CONFIRMADO, con causa localizada | C-46 |
| Art. 50.1 a un responsable del despliegue | NO VERIFICABLE sin los datos; las reglas actuales no lo asignan | C-46 |
| Sistemas del motor anterior sin obligaciones | CONFIRMADO | C-50 |
| «[object Object]» en el domicilio | CONFIRMADO, con causa localizada | C-47 |
| Conservación de 7 años y art. 72 | CONFIRMADO | C-48 |
| Citas erróneas en el alta | CONFIRMADO, las tres | C-27 |
| Apartado 27.4 de la FRIA | CONFIRMADO | C-33 |
| Nombres y tildes del catálogo | CONFIRMADO | C-45 |
| Textos en inglés | CONFIRMADO, los dos | C-45 |
| Tamaño de la organización | CONFIRMADO; además, dos escalas distintas | C-49 |
| Textos «Fluxion» | CONFIRMADO | C-29 |

## 14. Matriz requisito → cambio → archivos

«Nuevo» indica migración, acciones y pantalla nuevas, descritas en la ficha. Los requisitos con C-03 comparten `lib/iso/management-system*.ts`. La columna «Ambas normas» sigue los temas de la trazabilidad conjunta, que es una propuesta de normativa y no una correspondencia oficial.

| Requisito | Verificación | Cambios | Ambas normas | Producto o servicio | Archivos principales |
|---|---|---|---|---|---|
| 4.1 | CONFIRMADO | C-03, C-06 | No | Producto; análisis externo | `lib/iso/management-system.ts`, `lib/iso/management-review*.ts`, migración y pantalla nuevas |
| 4.2 | CONFIRMADO | C-03, C-06 | No | Producto; análisis externo | Los de 4.1 |
| 4.3 | CONFIRMADO; campo de texto EXISTE | C-01, C-03, C-07 | No | Producto; límites con apoyo externo | `plantillas/soa-iso42001/{actions.ts,header-actions.tsx,metadata-modal.tsx}`, `lib/documents/*` |
| 4.4 | CONFIRMADO | C-03, C-09 | Sí, art. 17 | Mixto | `lib/documents/{templates,compose}.ts`, migración nueva |
| 5.1 | CONFIRMADO; sesiones y acta EXISTEN | C-03, C-08 | No | Producto | `lib/iso/management-review.ts`, `management-review-server.ts` |
| 5.2 | CONFIRMADO | C-03, C-05, C-10 | No | Producto; redacción externa | `lib/governance/approval-map.ts`, `lib/approvals/*`, `lib/documents/*`, `lib/soa/proposals.ts`, migraciones nuevas |
| 5.3 | CONFIRMADO (solo el catálogo) | C-03 | No para el catálogo | Producto | `lib/iso/management-system.ts`, `management-system-server.ts` |
| 6.1.1 | CONFIRMADO | C-03, C-15 | Art. 9 | Producto; criterios con apoyo externo | `lib/fmea/treatment-plan-rules.ts`, nuevo |
| 6.1.2 | CONFIRMADO (catálogo) | C-03 | Art. 9 | Producto | `lib/iso/management-system*.ts` |
| 6.1.3 | CONFIRMADO; datos EXISTEN | C-03, C-16 | Art. 9 | Producto | `lib/fmea/treatment-plan.ts`, `plan/action-detail-panel.tsx` |
| 6.2 | CONFIRMADO | C-02, C-11 | Arts. 16 y 17 | Producto | `lib/iso/*`, nuevo |
| 6.3 | CONFIRMADO | C-03, C-14 | No | Producto | Nuevo |
| 7.1 | CONFIRMADO | C-08, C-14 | No | Producto | `lib/iso/management-review.ts`, nuevo |
| 7.2 | CONFIRMADO | C-17 | Art. 4 | Producto; formación externa | `lib/governance/oversight*.ts`, `usuarios/trainings-actions.ts` |
| 7.3 | CONFIRMADO | C-03, C-10 | Art. 4 | Producto; campañas externas | Nuevo |
| 7.4 | CONFIRMADO | C-03, C-18 | Arts. 13, 26.7, 26.11 y 50 | Producto | `components/notices/*`, nuevo |
| 7.5 | CONFIRMADO; versiones de evidencias EXISTEN | C-03, C-04, C-25 | Art. 18 | Producto | `lib/documents/*` |
| 8.1 | CONFIRMADO | C-20 | Arts. 22 a 25 | Producto | Nuevo |
| 8.2 | EXISTE | Ninguno | Art. 9 | — | `lib/evaluation-status/reevaluation.ts` |
| 8.3 | CONFIRMADO (catálogo) | C-03 | Art. 9 | Producto | `lib/iso/management-system*.ts` |
| 8.4 | EXISTE; catálogo CONFIRMADO | C-03 | Arts. 26.9 y 27 | Producto | `lib/evaluation-status/reevaluation-server.ts` |
| 9.1 | CONFIRMADO; por sistema EXISTE | C-11 | Arts. 26.5 y 72 | Producto | `lib/iso/*`, nuevo |
| 9.2 | CONFIRMADO | C-02, C-12 | No | Producto; auditoría externa posible | `lib/governance/functions.ts`, nuevo |
| 9.3 | CONFIRMADO; puntos EXISTEN | C-06 | No | Producto | `lib/iso/management-review*.ts` |
| 10.1 | CONFIRMADO | C-03, C-13 | No | Producto | Nuevo |
| 10.2 | CONFIRMADO | C-13 | Arts. 20 y 73 | Producto | `incidentes/actions.ts`, nuevo |
| A.2.2, A.2.3, A.2.4 | CONFIRMADO | C-05 | Arts. 16 y 17 | Producto; redacción externa | `lib/documents/*`, `lib/soa/proposals.ts` |
| A.3.3, A.8.3 | CONFIRMADO | C-19 | Arts. 85 a 87 | Producto; gestión externa posible | Nuevo |
| A.4.2, A.4.4, A.4.5 | CONFIRMADO | C-23 | Arts. 8 y 11 | Producto | `components/inventory/SystemWizard.jsx`, `inventario/[id]/system-detail-client.tsx` |
| A.4.3, A.7.2, A.7.3, A.7.5, A.7.6 | CONFIRMADO | C-21 | Art. 10 | Producto | `lib/documents/compose.ts`, nuevo |
| A.7.4 | CONFIRMADO; datos de entrada EXISTEN | C-21 | Arts. 10 y 26.4 | Producto | `lib/governance/operation.ts`, nuevo |
| A.4.6 | CONFIRMADO | C-17 | Art. 4 | Producto | Los de 7.2 |
| A.6.1.2 | CONFIRMADO | C-11 | Arts. 8 y 11 | Producto | Los de 6.2 |
| A.9.3 | CONFIRMADO | C-11 | Arts. 14, 26.1 y 26.2 | Producto | Los de 6.2 |
| A.6.1.3 | CONFIRMADO | C-25 | Arts. 8 y 11 | Producto; redacción externa | `lib/documents/*` |
| A.9.2 | CONFIRMADO | C-25 | Arts. 14, 26.1 y 26.2 | Producto; redacción externa | `lib/documents/*` |
| A.6.2.2 | CONFIRMADO | C-24, C-27 | Arts. 8 y 11 | Producto | `ajustes/tabs/seguridad.tsx`, nuevo |
| A.6.2.3, A.6.2.7 | CONFIRMADO | C-23 | Art. 11 | Producto | `lib/documents/applicability.ts` |
| A.6.2.4 | CONFIRMADO | C-24 | Art. 15 | Producto; pruebas externas posibles | `lib/documents/compose.ts`, nuevo |
| A.6.2.5 | CONFIRMADO; aviso EXISTE | C-22, C-26, C-30 | Art. 26 | Producto | `lib/evaluation-status/deployment.ts`, `components/inventory/SystemWizard.jsx` |
| A.6.2.6 | CONFIRMADO | C-22 | Arts. 26.5 y 72 | Producto | `lib/governance/operation.ts`, `inventario/[id]/operacion/*` |
| A.6.2.8 | CONFIRMADO | C-22, C-26 | Arts. 12, 19 y 26.6 | Producto | `lib/governance/logs.ts`, `inventario/[id]/logs-card.tsx` |
| A.8.2 | CONFIRMADO | C-23 | Arts. 13 y 50 | Producto | `lib/documents/templates.ts` |
| A.8.5 | CONFIRMADO | C-18 | Arts. 13, 26.7, 26.11 y 50 | Producto | Los de 7.4 |
| A.10.2, A.10.3, A.10.4 | CONFIRMADO | C-20 | Arts. 22 a 25 | Producto; evaluación externa posible | `inventario/[id]/system-detail-client.tsx`, nuevo |

### RIA

| Obligación | Verificación | Cambios | Ambas normas | Producto o servicio | Archivos principales |
|---|---|---|---|---|---|
| Art. 2 | Efecto EXISTE; 2.13 CONFIRMADO | C-33 | A.10.2 | Producto; validación de normativa | `lib/ai-act/rules.ts` |
| Art. 4 | CONFIRMADO | C-17, C-32 | 7.2, 7.3, A.4.6 | Producto; formación externa | `lib/governance/oversight*.ts`, migración |
| Art. 4 bis | CONFIRMADO | C-44 | A.4.3, A.7.2 a A.7.6 | Producto | Nuevo |
| Art. 5 | CONFIRMADO; bloqueo EXISTE | C-32 | No | Producto; validación de normativa | `lib/ai-act/{types,catalog,rules}.ts`, `lib/preliminary-questionnaire/*` |
| Art. 6.1 | Categorías EXISTEN; Ómnibus CONFIRMADO | C-33 | No | Producto; validación de normativa | `lib/ai-act/*` |
| Art. 6.2 | CONFIRMADO | C-31 | No | Producto | `inventario/[id]/system-detail-client.tsx`, `services/agents/fluxion_agents/routes/classification.py` |
| Arts. 6.3 y 6.4 | EXISTE | Ninguno propio | No | — | `lib/documents/applicability.ts` |
| Arts. 25.2 a 25.4 | CONFIRMADO | C-20, C-33 | A.10.3, A.10.4 | Producto; contratos externos | Nuevo |
| Arts. 111 y 113 | CONFIRMADO; columna EXISTE vacía | C-34 | No | Producto; validación de normativa | `lib/ai-act/obligations.ts`, `lib/gaps/data.ts` |
| Art. 8 | CONFIRMADO | C-35 | A.6.1.2 a A.6.2.7 | Producto | `lib/obligations/proposals.ts` |
| Art. 9 | CONFIRMADO (9.6 a 9.8) | C-24 | 6.1.1 a 6.1.3, 8.2, 8.3 | Producto; pruebas externas posibles | Nuevo |
| Art. 10 | CONFIRMADO | C-21 | A.4.3, A.7.2 a A.7.6 | Producto | `lib/documents/compose.ts`, nuevo |
| Art. 11 | CONFIRMADO | C-49 | A.6.2.3, A.6.2.7 | Producto, cuando haya formulario | `lib/documents/templates.ts` |
| Arts. 12, 19 | CONFIRMADO | C-37 | A.6.2.8 | Producto | `lib/governance/logs.ts`, `logs-card.tsx` |
| Art. 13 | CONFIRMADO | C-23 | A.8.2 | Producto; redacción externa | `lib/documents/*` |
| Art. 15 | CONFIRMADO | C-24 | A.6.2.4 | Producto; pruebas externas posibles | Nuevo |
| Arts. 16, 40 a 42, 43 y 44, 47, 48 | CONFIRMADO | C-35 | Solo el art. 16: 4.4, 5.2 y 6.2 | Producto; evaluación externa posible | `lib/documents/*`, nuevo |
| Art. 17 | CONFIRMADO | C-09, C-25 | 4.4, 5.2, 6.2 | Producto; redacción externa | `lib/documents/*` |
| Art. 18 | CONFIRMADO | C-48 | 7.5 | Producto | `organizacion/tabs/operaciones.tsx` |
| Art. 20 | CONFIRMADO | C-36 | 10.2 | Producto | `components/notices/*`, nuevo |
| Art. 21 | CONFIRMADO (cita) | C-45 | 10.2, A.8.4 | Producto | `incidentes/requerimientos/requerimientos-client.tsx` |
| Arts. 22, 23, 24, 54 | CONFIRMADO | C-38 | Arts. 22 a 24: A.10.3, A.10.4 | Producto; mandatos externos | Nuevo |
| Art. 26.1 | CONFIRMADO | C-22 | A.9.2 a A.9.4 | Producto | `lib/evaluation-status/deployment.ts` |
| Art. 26.5 | EXISTE | Ninguno | 9.1, A.6.2.6 | — | `components/notices/*` |
| Arts. 26.7, 26.11 | CONFIRMADO | C-18 | 7.4, A.8.5 | Producto; textos del cliente | Nuevo |
| Art. 26.8 | EXISTE | Ninguno | No | — | `lib/documents/applicability.ts` |
| Art. 26.10 | CONFIRMADO; informe anual EXISTE | C-41 | No | Producto, según demanda | `lib/governance/biometric.ts`, nuevo |
| Art. 27 | CONFIRMADO (27.4) | C-31, C-33 | 6.1.4, 8.4, A.5.2 a A.5.5 | Producto | `lib/documents/derive-fria.ts`, migración |
| Art. 49.1 | CONFIRMADO (domicilio) | C-47 | No | Producto | `lib/documents/derive-eu-registry.ts` |
| Art. 49.2 | EXISTE; puntos 7 y 9 CONFIRMADO | C-33 | No | Producto | Migración de plantilla |
| Art. 50.1 | CONFIRMADO; asignación NO VERIFICABLE | C-39, C-46 | 7.4, A.8.2, A.8.5 | Producto | `lib/ai-systems/scoring.ts`, nuevo |
| Art. 50.2 | CONFIRMADO | C-34, C-39 | 7.4, A.8.2, A.8.5 | Producto | Nuevo |
| Arts. 50.3, 50.4, 50.5 | CONFIRMADO | C-39 | 7.4, A.8.2, A.8.5 | Producto | Nuevo |
| Arts. 51 y 52, 55 | CONFIRMADO | C-40 | No | Producto según demanda; evaluación externa | `lib/documents/*` |
| Art. 53 | CONFIRMADO | C-31, C-40 | No | Producto, según demanda | `lib/documents/*` |
| Art. 72 | CONFIRMADO | C-43 | 9.1, A.6.2.6 | Producto | `lib/documents/compose.ts` |
| Art. 73 | CONFIRMADO | C-43 | 10.2, A.8.4 | Producto | `incidentes/*` |
| Arts. 60 y 61 | CONFIRMADO | C-42 | No | Producto, según demanda | Nuevo |
| Arts. 85, 86, 87 | CONFIRMADO | C-19 | A.3.3, A.8.3 | Producto; gestión externa posible | Nuevo |
