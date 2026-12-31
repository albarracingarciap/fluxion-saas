RSM España Risk Advisory Services

> **REG TECH**
>
> **CompaaS IA**
>
> Trazabilidad conjunta: ISO/IEC 42001 y Reglamento de IA

**Síntesis del 1 de diciembre de 2026**\
Documento interno de trabajo\
Cruce por temas de las trazabilidades ISO/IEC 42001 y RIA de la aplicación CompaaS IA

> **ESTADO DEL DOCUMENTO**
>
> Síntesis elaborada el 1 de diciembre de 2026 a partir de las dos trazabilidades de detalle: ISO/IEC 42001 (revisión del 19 de noviembre de 2026) y RIA (revisión del 1 de diciembre de 2026). No se ha vuelto a revisar la aplicación. La agrupación por temas y la correspondencia entre cláusulas de la ISO y artículos del RIA son una propuesta propia por afinidad de contenido; no proceden de una tabla oficial. Borrador interno, sin validar con RSM ni con el equipo de CompaaS IA.
>
> Actualización del 30 de diciembre de 2026: se han puesto al día los nombres de las pantallas tras el rediseño de la aplicación. Los estados, lo que falta y el alcance son los de la síntesis original: no recogen las funciones añadidas ni corregidas desde entonces, salvo la comparación del plan de tratamiento con el anexo A (6.1.3), el compromiso de la dirección (5.1), el plazo de conservación de las evidencias (art. 18) y la política de IA como documento (5.2, 7.5 y A.2.2 a A.2.4, en parte), que llevan su nota.

**CONTENIDO**

[Cómo leer el documento](#cómo-leer-el-documento)

[Resumen](#resumen)

[Temas comunes a las dos normas](#temas-comunes-a-las-dos-normas)

[Temas que solo pide la ISO/IEC 42001](#temas-que-solo-pide-la-isoiec-42001)

[Temas que solo pide el RIA](#temas-que-solo-pide-el-ria)

[Alcance de este documento](#alcance-de-este-documento)

Los 65 requisitos de la UNE-ISO/IEC 42001:2025 y las 61 obligaciones del Reglamento (UE) 2024/1689 (RIA) agrupados en 22 temas. Cada tema indica qué pide cada norma, qué hace la aplicación y qué falta. Resume las dos trazabilidades de detalle, que siguen siendo la referencia para cada requisito.

# Cómo leer el documento

En las tablas, las columnas de cada norma listan los requisitos que entran en el tema y cuántos están en cada estado. El estado de cada requisito es el de su trazabilidad de detalle.

| **Estado** | **Qué significa** |
|----|----|
| **Soportado** | La aplicación tiene una función propia que hace el trabajo que pide el requisito y deja evidencia. |
| **Parcial** | Hay funciones que cubren una parte del requisito. La otra parte se lleva fuera de la aplicación o no tiene dónde ir. |
| **Solo registro** | La aplicación solo permite marcar el estado del requisito, nombrar un responsable, escribir notas y adjuntar evidencias. |
| **No soportado** | El requisito no aparece en la aplicación. |

# Resumen

| **Grupo** | **Temas** | **Requisitos ISO 42001** | **Obligaciones RIA** | **Qué implica** |
|----|----|----|----|----|
| **Comunes a las dos normas** | 15 | 56 | 43 | El trabajo hecho en la aplicación cuenta para las dos |
| **Solo ISO/IEC 42001** | 3 | 9 | 0 | Trabajo añadido para quien quiera certificar la ISO 42001 |
| **Solo RIA** | 4 | 0 | 18 | Obligación legal que la ISO 42001 no cubre |
| **Total** | **22** | **65** | **61** |  |

- De los 65 requisitos de la ISO, 56 comparten tema con alguna obligación del RIA. De las 61 obligaciones del RIA, 43 comparten tema con la ISO.
- La gestión de riesgos, la supervisión humana, los incidentes, los requerimientos de la autoridad, la formación y la biblioteca de evidencias se hacen una vez en la aplicación y cuentan para las dos normas. Son también de lo mejor resuelto.
- En evaluación de impacto la aplicación tiene tres expedientes separados (AISIA, FRIA y DPIA) que repiten parte del contenido. En este tema se duplica trabajo.
- Varias funciones nacieron para el RIA y solo son obligatorias en sistemas de alto riesgo: plan de despliegue, vigilancia del funcionamiento, registro de logs y documentación técnica. La ISO pide lo mismo para cualquier sistema dentro del alcance, así que una organización con sistemas de riesgo limitado o mínimo tiene menos apoyo para certificarse.
- Hay huecos que son comunes y que un mismo desarrollo cerraría para las dos normas: el canal de inquietudes y reclamaciones, el plan de comunicación con la constancia de lo que se informa, el registro de proveedores con sus acuerdos, la gestión de los datos de entrenamiento, el plan de formación por perfiles y la gestión de la política y los procedimientos como documentos. **Corregido en parte el 30 de diciembre de 2026:** la política de IA ya se gestiona como documento. Desde el 31 de diciembre de 2026, también los procedimientos.
- Lo que añade la ISO 42001 a un cliente que ya gestiona el RIA en la aplicación es sobre todo el sistema de gestión a nivel de organización: contexto, partes interesadas, alcance, política, objetivos, comunicación y auditoría interna. Es la parte con menos soporte, y hoy se lleva fuera y se adjunta como evidencia, salvo la política de IA desde el 30 de diciembre de 2026 y el contexto, las partes interesadas y el alcance desde el 31.
- Lo que añade el RIA a un cliente que parte de la ISO 42001 es la clasificación de cada sistema, que está bien cubierta, y las obligaciones del proveedor sobre evaluación de la conformidad, declaración UE, marcado CE y registro, que tienen poco más que el registro de la obligación.

# Temas comunes a las dos normas

En estos temas las dos normas piden cosas parecidas y la aplicación las atiende con las mismas funciones.

| **Tema** | **ISO/IEC 42001** | **RIA** | **Qué hace CompaaS IA** | **Qué falta** |
|----|----|----|----|----|
| **Ámbito y papel de la organización frente a cada sistema** | A.10.2<br>**Parcial** | Arts. 2, 3 y 25.1<br>**3 soportados** | El cuestionario preliminar y la ficha recogen si es un sistema de IA, las exclusiones y el papel de la organización (proveedor, responsable del despliegue, importador, distribuidor, representante autorizado), con las preguntas del art. 25 que la convierten en proveedora | Reparto de responsabilidades con socios, proveedores y clientes, por ejemplo en contrato (A.10.2) |
| **Proveedores, clientes y cadena de valor** | A.10.3 y A.10.4<br>**1 parcial**, **1 solo registro** | Arts. 22, 23, 24 y 25.2 a 25.4<br>**4 solo registro** | La ficha recoge la clasificación que declara el proveedor y sus documentos (instrucciones de uso, declaración UE de conformidad, registro UE, documentación técnica), que se guardan como evidencia. Papeles de importador, distribuidor y representante autorizado seleccionables | Registro de proveedores con su selección, evaluación y seguimiento. Acuerdo escrito con quienes suministran componentes o modelos (art. 25.4). Requisitos de los clientes cuando la organización provee sistemas |
| **Gestión de riesgos** | 6.1.1, 6.1.2, 6.1.3, 8.2 y 8.3<br>**4 soportados**, **1 parcial** | Art. 9<br>**Soportado** | Evaluación de riesgos por modos de fallo (FMEA) y plan de tratamiento con decisión por modo de fallo, controles, riesgo residual, aprobación por niveles y revisiones periódicas. El mismo trabajo alimenta el apartado IV.5 del Anexo IV | Criterios de riesgo documentados como tales y riesgos del propio sistema de gestión (6.1.1). Comparación de los controles con el anexo A (6.1.3): **corregido el 30 de diciembre de 2026**, el plan de tratamiento la muestra en su pestaña «Anexo A». Pruebas del art. 9.6 a 9.8 |
| **Evaluaciones de impacto** | 6.1.4, 8.4 y A.5.2 a A.5.5<br>**5 soportados**, **1 parcial** | Arts. 26.9 y 27<br>**2 soportados** | Tres expedientes por sistema: AISIA (ISO 42001), FRIA (art. 27) y DPIA (art. 35 del RGPD). Los tres toman datos de la ficha, pasan por el DPO y generan un PDF que queda como evidencia | Revisión periódica programada de la AISIA (8.4). Los tres expedientes son documentos separados y repiten contenido (personas afectadas, riesgos, medidas); tras el Ómnibus la FRIA puede remitirse a la DPIA (art. 27.4) |
| **Roles, supervisión humana y uso previsto** | 5.3, A.3.2 y A.9.2 a A.9.4<br>**3 soportados**, **1 parcial**, **1 solo registro** | Arts. 14, 26.1 y 26.2<br>**2 soportados**, **1 parcial** | Roles de permisos, funciones de gobierno, comités y responsables por sistema. Responsable de supervisión humana y suplente, obligatorios en alto riesgo, con modalidad, medidas de vigilancia y registro de decisiones humanas. Uso previsto y usos prohibidos en la ficha, y suspensión del uso | Procedimiento y objetivos de uso responsable documentados como tales (A.9.2 y A.9.3): **corregido en parte el 31 de diciembre de 2026**, el procedimiento de uso responsable se redacta, se aprueba y se versiona en ISO 42001 › Documentos y propone el control A.9.2; faltan los objetivos. Medidas con las que se asegura el uso conforme a las instrucciones (art. 26.1) |
| **Competencia, formación y toma de conciencia** | 7.2, 7.3 y A.4.6<br>**2 parciales**, **1 no soportado** | Art. 4<br>**Parcial** | Formación registrada en la ficha de cada miembro, de dos tipos: alfabetización en IA (art. 4) y supervisión de un sistema (art. 26.2), con fecha, caducidad y evidencia. Contador de miembros con formación válida | Competencias necesarias por rol o perfil, plan de formación y evaluación de su eficacia. Constancia de que la plantilla conoce la política (7.3). Personas que usan los sistemas sin ser usuarios de la aplicación |
| **Datos** | A.4.3 y A.7.2 a A.7.6<br>**4 parciales**, **2 solo registro** | Arts. 4 bis, 10 y 26.4<br>**1 soportado**, **1 parcial**, **1 no soportado** | La ficha recoge fuentes, categorías, bases jurídicas, volumen, retención y si los datos de entrenamiento están documentados. Declaración de datos de entrada con controles de calidad y verificación periódica, obligatoria en alto riesgo (art. 26.4). Apartado IV.2.d del Anexo IV | Gestión de los datos de entrenamiento, validación y prueba: procedencia, preparación, calidad y examen de sesgos (A.7.2 a A.7.6 y art. 10.2). Condiciones del art. 4 bis. El módulo «Linaje de datos y modelos» está en construcción |
| **Diseño, desarrollo y documentación técnica** | A.4.2, A.4.4, A.4.5, A.6.1.2, A.6.1.3, A.6.2.2, A.6.2.3 y A.6.2.7<br>**6 parciales**, **2 solo registro** | Arts. 8 y 11, anexo IV<br>**1 soportado**, **1 solo registro** | Ficha técnica por dominios (resumen, datos y privacidad, tecnología, gobierno y controles). Expediente del Anexo IV con sus apartados, lo que falta, revisión y PDF inmutable, obligatorio cuando la organización es proveedora de un sistema de alto riesgo | Documentación de diseño y técnica para los sistemas propios que no son de alto riesgo (A.6.2.3 y A.6.2.7). Objetivos y procedimiento de desarrollo responsable (A.6.1.2 y A.6.1.3): **corregido en parte el 31 de diciembre de 2026**, el procedimiento se redacta, se aprueba y se versiona en ISO 42001 › Documentos y propone el control A.6.1.3; faltan los objetivos. Requisitos funcionales y de rendimiento (A.6.2.2) |
| **Pruebas, precisión y ciberseguridad** | A.6.2.4<br>**Parcial** | Art. 15<br>**Parcial** | La ficha recoge si se han hecho pruebas adversarias. Apartados IV.2.g, IV.2.h y IV.4 del Anexo IV. La función de seguridad de la información valida los controles de seguridad del plan de tratamiento | Pruebas, métricas y criterios de aceptación, con su seguimiento, para cualquier sistema. Los módulos «Deriva y equidad» y «Telemetría y evaluación» están en construcción o en prueba |
| **Operación, vigilancia del funcionamiento y registros** | 8.1, 9.1, A.6.2.5, A.6.2.6 y A.6.2.8<br>**2 soportados**, **3 parciales** | Arts. 12, 19, 26.5, 26.6 y 72<br>**3 soportados**, **1 parcial**, **1 solo registro** | Recorrido por sistema en siete pasos, con sus condiciones, y plan de despliegue antes de pasar a Producción. Vigilancia del funcionamiento con indicadores, frecuencia y responsable. Tarjeta «Registro de logs» con conservación mínima de 6 meses. Plan de vigilancia poscomercialización para el proveedor. Indicadores en Inicio | El plan de despliegue, la vigilancia y el registro de logs solo son obligatorios en alto riesgo; en el resto de sistemas son opcionales o no aparecen, y la ISO los pide para todos. Qué eventos registra el sistema (art. 12). Definir qué se mide, cómo y con qué metas (9.1) |
| **Información y transparencia hacia usuarios y personas afectadas** | 7.4, A.8.2 y A.8.5<br>**2 parciales**, **1 no soportado** | Arts. 13, 26.7, 26.11 y 50<br>**1 parcial**, **6 solo registro**, **1 no soportado** | Instrucciones de uso del proveedor adjuntas como evidencia. Obligaciones de información del RIA en el catálogo (arts. 13, 26.7, 26.11 y 50.1 a 50.4), que el motor asigna según las respuestas de la ficha. Expedientes exportables en PDF | Plan de comunicación: qué se informa, a quién, cuándo y cómo (7.4 y A.8.5). Constancia de la información dada a trabajadores, personas afectadas y usuarios (arts. 26.7, 26.11 y 50). Plantilla de instrucciones de uso (art. 13.3) |
| **Canal de inquietudes y reclamaciones** | A.3.3 y A.8.3<br>**2 solo registro** | Arts. 85, 86 y 87<br>**1 parcial**, **2 solo registro** | La ficha pregunta si existe un mecanismo de reclamación y la vigilancia del funcionamiento admite un indicador de quejas. Dar parte de un incidente está al alcance de los usuarios de la aplicación | Canal para que empleados, usuarios y personas afectadas planteen inquietudes, reclamaciones o solicitudes de explicación, con confidencialidad, registro y seguimiento. Falta para las dos normas |
| **Incidentes, medidas correctoras y relación con la autoridad** | 10.2 y A.8.4<br>**1 soportado**, **1 parcial** | Arts. 20, 21, 26.12 y 73<br>**3 soportados**, **1 parcial** | Registro de incidentes con clasificación del art. 3.49, plazos del art. 73, causa raíz, impacto y acciones correctivas como tareas. Registro de requerimientos de la autoridad con plazo, responsable y respuesta | Registro de no conformidades del sistema de gestión, como los hallazgos de auditoría, y verificación de la eficacia de las acciones (10.2). Retirada o recuperación del sistema y aviso a la cadena (art. 20). El informe a la autoridad se prepara fuera |
| **Información documentada y conservación** | 7.5<br>**Parcial** | Art. 18<br>**Parcial** | Biblioteca de evidencias con propietario, estado, revisión, aprobación y caducidad. PDF inmutables con huella. Plazos de conservación declarados por categoría | Control de versiones de los documentos propios (política, procedimientos), que hoy solo se adjuntan: **corregido en parte el 30 de diciembre de 2026**, la política de IA ya tiene versiones. Desde el 31 de diciembre de 2026, también los procedimientos. Los plazos son una declaración, y la recomendación para las evidencias (7 años) quedaba por debajo de los diez del art. 18: **corregido el 30 de diciembre de 2026**, ya indica diez años |
| **Política, objetivos y sistema de gestión** | 4.4, 5.2, 6.2 y A.2.2 a A.2.4<br>**1 parcial**, **5 solo registro** | Arts. 16 y 17<br>**2 solo registro** | La política de IA y los objetivos tienen un registro de estado, responsable y evidencia. Las obligaciones del proveedor (art. 16) y su sistema de gestión de la calidad (art. 17) figuran en el catálogo. El conjunto de la aplicación da soporte a los procesos | Gestión de la política como documento (redacción, aprobación, comunicación y revisión): **corregido en parte el 30 de diciembre de 2026**, se redacta, se aprueba y se versiona en la aplicación, con fecha de revisión y aviso antes de que venza. Al aprobarla, su PDF queda como evidencia y se proponen la 5.2 y los controles A.2.2 a A.2.4 (este, desde la segunda versión); falta su comunicación. Registro de objetivos con indicador y meta. Descripción del sistema de gestión y de sus procesos, que serviría también para el sistema de gestión de la calidad del art. 17: **corregido el 31 de diciembre de 2026**, se redacta, se aprueba y se versiona en ISO 42001 › Documentos. Si la organización es proveedora de un sistema de alto riesgo, incluye un bloque opcional con los aspectos del art. 17.1; con todos redactados, propone esa obligación. La lista de aspectos está pendiente de revisión normativa |

# Temas que solo pide la ISO/IEC 42001

Son requisitos del sistema de gestión a nivel de organización. El RIA no tiene una obligación equivalente.

| **Tema** | **ISO/IEC 42001** | **RIA** | **Qué hace CompaaS IA** | **Qué falta** |
|----|----|----|----|----|
| **Contexto, partes interesadas y alcance** | 4.1, 4.2 y 4.3<br>**2 parciales**, **1 no soportado** | Sin obligación equivalente | Perfil regulatorio de la organización (sector, país, tamaño, marcos normativos activos, apetito al riesgo) y campo de alcance en la Declaración de Aplicabilidad | Registro de cuestiones externas e internas, registro de partes interesadas y documento de alcance. **Corregido el 31 de diciembre de 2026:** ISO 42001 › Contexto registra las cuestiones, el cambio climático y las partes interesadas con sus requisitos, e ISO 42001 › Documentos tiene el documento de alcance, con aprobación, versiones y PDF |
| **Liderazgo, recursos y planificación de cambios** | 5.1, 6.3 y 7.1<br>**1 parcial**, **1 solo registro**, **1 no soportado** | Sin obligación equivalente | Comité de revisión por la dirección con quórum y acta, que aprueba los planes de mayor nivel y la Declaración de Aplicabilidad. Registro de estado y evidencia para los recursos | Evidencia del compromiso de la dirección (5.1): **corregido el 30 de diciembre de 2026**, la revisión por la dirección trata los recursos y la comunicación, y lo recoge su acta. Registro de los recursos del sistema de gestión (7.1) y de sus cambios (6.3) |
| **Auditoría interna, revisión por la dirección y mejora** | 9.2, 9.3 y 10.1<br>**1 soportado**, **1 parcial**, **1 solo registro** | Sin obligación equivalente | Revisión por la dirección con orden del día que se rellena con datos de la aplicación, acuerdos y acta. Los acuerdos generan tareas. Registro de estado y evidencia para la auditoría interna | Programa, plan e informe de auditoría interna. Registro de oportunidades de mejora |

# Temas que solo pide el RIA

Son obligaciones propias del Reglamento. La ISO/IEC 42001 no tiene un requisito equivalente.

| **Tema** | **ISO/IEC 42001** | **RIA** | **Qué hace CompaaS IA** | **Qué falta** |
|----|----|----|----|----|
| **Clasificación, prácticas prohibidas y calendario** | Sin requisito equivalente | Arts. 5, 6, 111 y 113<br>**2 soportados**, **2 parciales**, **1 no soportado** | Supuestos del RIA en el cuestionario y en la ficha: prácticas prohibidas, productos del anexo I, ámbitos del anexo III y excepción del art. 6.3. El motor clasifica, cita el fundamento y guarda cada clasificación como versión | Las dos prácticas prohibidas que añade el Ómnibus. Calendario de aplicación y régimen transitorio. Resolver la reclasificación que queda pendiente al cambiar los supuestos |
| **Evaluación de la conformidad, declaración UE, marcado CE y registro** | Sin requisito equivalente | Arts. 26.8, 40 a 44 y 47 a 49<br>**1 soportado**, **1 parcial**, **5 solo registro** | Ficha para el registro UE con los puntos del anexo VIII, sección A. Campo para el registro del proveedor cuando la organización es responsable del despliegue. El resto son obligaciones del catálogo | Procedimiento de evaluación de la conformidad y su resultado, plantilla de la declaración UE de conformidad y fichas de registro de las secciones B y C del anexo VIII |
| **Modelos de IA de uso general** | Sin requisito equivalente | Arts. 51 a 55<br>**2 parciales**, **2 solo registro** | Preguntas sobre si la organización desarrolla un modelo de IA de uso general y su cómputo de entrenamiento. Expediente «Ficha del modelo» | Notificación a la Comisión, política de derechos de autor, resumen de los contenidos de entrenamiento y obligaciones de los modelos con riesgo sistémico |
| **Biometría en diferido y pruebas en condiciones reales** | Sin requisito equivalente | Arts. 26.10, 60 y 61<br>**1 solo registro**, **1 no soportado** | La identificación biométrica remota en diferido figura en el catálogo de obligaciones | Autorización y registro de cada uso (art. 26.10). Plan, registro y consentimiento de las pruebas en condiciones reales (arts. 60 y 61) |

# Alcance de este documento

- Este documento no añade comprobaciones nuevas en la aplicación. Los estados de la ISO/IEC 42001 son los de la revisión del 19 de noviembre de 2026 y los del RIA, los de la revisión del 1 de diciembre de 2026; la aplicación puede haber cambiado entre las dos fechas.
- Detalle de cada requisito, con dónde se ve en la aplicación: «Trazabilidad ISO 42001 en CompaaS IA» y «Trazabilidad RIA en CompaaS IA», en esta misma carpeta.
- Cada requisito de la ISO y cada obligación del RIA aparece en un solo tema. Cuando un requisito toca varios temas se ha puesto en el más cercano.
- La correspondencia entre las dos normas es una propuesta propia por afinidad de contenido. **\[VERIFICAR\]** si CEN-CENELEC o la Comisión han publicado una correspondencia oficial entre la ISO/IEC 42001 y el RIA antes de usar esta tabla con un cliente.
- El RIA se ha tomado con los cambios del Reglamento (UE) 2026/1744 (Ómnibus digital sobre IA).
