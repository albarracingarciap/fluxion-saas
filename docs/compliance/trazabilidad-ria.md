RSM España Risk Advisory Services

> **REG TECH**
>
> **CompaaS IA**
>
> Trazabilidad con el Reglamento de IA

**Revisión del 1 de diciembre de 2026**\
Documento interno de trabajo\
Comparación del Reglamento de IA (RIA) con la aplicación CompaaS IA

> **ESTADO DEL DOCUMENTO**
>
> Revisión hecha el 1 de diciembre de 2026 en la aplicación publicada (fluxion-ai.es), sobre la organización de prueba cargada y el sistema de alto riesgo ficticio «PRUEBA RSM». Artículos contrastados con el texto del RIA publicado en el DOUE el 12 de julio de 2024 y con el artículo 1 del Reglamento (UE) 2026/1744, leído en EUR-Lex; el texto legal no se reproduce. Borrador interno, sin validar con RSM ni con el equipo de CompaaS IA.
>
> Actualización del 30 de diciembre de 2026: se han puesto al día los nombres y las ubicaciones de las pantallas tras el rediseño de la aplicación. Los estados, lo que falta, los hallazgos y el alcance son los de la revisión original: no recogen las funciones añadidas ni corregidas desde entonces, salvo dos hallazgos ya corregidos, que llevan su nota: el plazo de conservación de las evidencias (art. 18) y las citas del RIA en el alta del sistema.

**CONTENIDO**

[Cómo leer el estado](#cómo-leer-el-estado)

[Resumen](#resumen)

[Ámbito, alfabetización y prácticas prohibidas](#ámbito-alfabetización-y-prácticas-prohibidas)

[Clasificación, papeles y calendario](#clasificación-papeles-y-calendario)

[Requisitos de los sistemas de alto riesgo](#requisitos-de-los-sistemas-de-alto-riesgo)

[Obligaciones de proveedores, importadores y distribuidores](#obligaciones-de-proveedores-importadores-y-distribuidores)

[Obligaciones del responsable del despliegue](#obligaciones-del-responsable-del-despliegue)

[Evaluación de la conformidad y registro](#evaluación-de-la-conformidad-y-registro)

[Obligaciones de transparencia](#obligaciones-de-transparencia)

[Modelos de IA de uso general](#modelos-de-ia-de-uso-general)

[Vigilancia poscomercialización, incidentes y pruebas](#vigilancia-poscomercialización-incidentes-y-pruebas)

[Derechos de las personas](#derechos-de-las-personas)

[Otros hallazgos para el equipo de producto](#otros-hallazgos-para-el-equipo-de-producto)

[Alcance de esta revisión](#alcance-de-esta-revisión)

Cada obligación que el Reglamento (UE) 2024/1689 (RIA) impone a proveedores, responsables del despliegue, importadores y distribuidores, con el estado de soporte en la aplicación, cómo lo soporta, dónde se ve y qué falta. Incluye los cambios del Reglamento (UE) 2026/1744 (Ómnibus digital sobre IA). Revisión hecha en la aplicación (fluxion-ai.es) sobre la organización de prueba cargada y el sistema de alto riesgo ficticio «PRUEBA RSM».

# Cómo leer el estado

| **Estado** | **Qué significa** |
|----|----|
| **Soportado** | La aplicación tiene una función propia que hace el trabajo que pide el artículo y deja evidencia (expediente, evaluación, registro con historial). |
| **Parcial** | Hay funciones que cubren una parte de la obligación. La otra parte hay que llevarla fuera de la aplicación y adjuntarla como evidencia, o no tiene dónde ir. |
| **Solo registro** | La obligación figura en el catálogo y aparece en la pestaña Obligaciones AI Act del sistema, donde se le pone estado, prioridad, fecha objetivo, notas y evidencias. El trabajo en sí se hace fuera. |
| **No soportado** | La obligación no aparece en la aplicación: no hay pantalla, campo ni entrada en el catálogo de obligaciones. |

# Resumen

| **Bloque** | **Soportado** | **Parcial** | **Solo registro** | **No soportado** |
|----|----|----|----|----|
| **Ámbito, alfabetización y prácticas prohibidas (arts. 2, 4, 4 bis y 5)** | 1 | 2 | 0 | 1 |
| **Clasificación, papeles y calendario (arts. 3, 6, 25, 111 y 113)** | 4 | 1 | 1 | 1 |
| **Requisitos de los sistemas de alto riesgo (arts. 8 a 15)** | 3 | 4 | 1 | 0 |
| **Proveedores, importadores y distribuidores (arts. 16 a 24)** | 1 | 2 | 6 | 0 |
| **Responsable del despliegue (arts. 26 y 27)** | 7 | 2 | 3 | 0 |
| **Evaluación de la conformidad y registro (arts. 40 a 49)** | 1 | 0 | 5 | 0 |
| **Transparencia (art. 50)** | 0 | 0 | 4 | 1 |
| **Modelos de IA de uso general (arts. 51 a 55)** | 0 | 2 | 2 | 0 |
| **Vigilancia poscomercialización, incidentes y pruebas (arts. 60, 61, 72 y 73)** | 2 | 0 | 0 | 1 |
| **Derechos de las personas (arts. 85 a 87)** | 0 | 1 | 2 | 0 |
| **Total (61 obligaciones)** | **19** | **14** | **24** | **4** |

- Lo mejor resuelto son las obligaciones del responsable del despliegue de un sistema de alto riesgo: supervisión humana, datos de entrada, vigilancia del funcionamiento, suspensión del uso, registro de logs, DPIA y FRIA. El plan de despliegue las reúne en ocho comprobaciones antes de pasar a Producción.
- La clasificación también está bien cubierta: ámbitos del anexo III, excepción del art. 6.3 con sus condiciones, papel de la organización y cambio de papel a proveedor del art. 25. Cada clasificación queda como versión con su fundamento.
- Para el proveedor, la aplicación tiene expedientes para la documentación técnica del anexo IV, la ficha para el registro UE y el plan de vigilancia poscomercialización, además de la evaluación de riesgos. El sistema de gestión de la calidad, la evaluación de la conformidad, la declaración UE de conformidad y el marcado CE tienen solo el registro de la obligación.
- El catálogo de obligaciones del RIA tiene 52 entradas, dos de ellas retiradas (arts. 26 y 50, sustituidas por sus apartados). Cada obligación que el motor asigna a un sistema admite estado, prioridad, fecha objetivo, notas y evidencias, y aparece como gap en Análisis de Gaps, donde se asigna, se convierte en tarea o se excluye con aprobación.
- La aplicación no recoge los cambios del Ómnibus. Faltan las dos prácticas prohibidas nuevas (aplicables desde el 2 de diciembre de 2026), el art. 4 conserva la redacción anterior y no aparecen el art. 4 bis ni los cambios de los arts. 6, 25 y 27.
- No hay calendario de aplicación. La aplicación trata las obligaciones de alto riesgo como exigibles hoy, cuando tras el Ómnibus se aplican desde el 2 de diciembre de 2027 (anexo III) o el 2 de agosto de 2028 (anexo I), y no distingue los sistemas ya introducidos en el mercado (art. 111).
- Al cambiar el papel o los supuestos de un sistema, la aplicación propone una clasificación nueva que queda «pendiente de reconciliación». No he encontrado dónde se resuelve, y mientras tanto las obligaciones, la FRIA y la ficha del modelo siguen con la clasificación anterior. Ocurre en el sistema de prueba y en otro de la organización desde el 28 de octubre.
- En las obligaciones de transparencia del art. 50 la aplicación detecta el supuesto y registra la obligación. Cómo se informa a las personas o cómo se marca el contenido se documenta fuera.

# Ámbito, alfabetización y prácticas prohibidas

Se aplican a cualquier proveedor o responsable del despliegue, sea cual sea el nivel de riesgo del sistema.

| **Obligación** | **Estado** | **Cómo lo soporta** | **Dónde se ve en la aplicación** | **Qué falta** |
|----|----|----|----|----|
| **Art. 2 · Ámbito de aplicación y exclusiones** | **Soportado** | El cuestionario preliminar y la ficha preguntan si es un sistema de IA, con la definición del art. 3.1, y si entra en alguna exclusión: fines militares, autoridades de terceros países, investigación y desarrollo, componentes de código abierto o uso personal | **Sistemas de IA** › Empezar con un cuestionario › Información básica; ficha › Editar › paso 3, Supuestos AI Act | No he comprobado qué hace el motor cuando se marca una exclusión. El apartado 13 que añade el Ómnibus (productos del anexo I, sección A) no figura |
| **Art. 4 · Alfabetización en materia de IA** | **Parcial** | Formación registrada en la ficha de cada miembro, con el tipo «Alfabetización en IA (Art. 4)», fecha, caducidad y un registro de formación validado como evidencia. Contador de miembros con formación válida. Obligación en el catálogo para todo sistema en el ámbito | **Administración** › Usuarios y roles › detalle del miembro › Formación; ficha › pestaña Obligaciones AI Act | Plan de formación por perfiles según conocimientos, experiencia y contexto de uso. Personas que usan los sistemas en nombre de la organización sin ser usuarios de la aplicación. El catálogo conserva la redacción anterior al Ómnibus («garantizar un nivel suficiente») |
| **Art. 4 bis · Categorías especiales de datos para detectar y corregir sesgos (artículo nuevo)** | **No soportado** | Nada. La ficha recoge si el sistema trata categorías especiales del art. 9 del RGPD, sin relación con este artículo | Nada | Registro de las condiciones que exige el artículo cuando se usan estos datos para detectar sesgos: necesidad, medidas de seguridad, acceso restringido, supresión y justificación |
| **Art. 5 · Prácticas de IA prohibidas** | **Parcial** | Lista de ocho prácticas prohibidas en el cuestionario preliminar y en la ficha, con la opción «Ninguna de las anteriores». La clasificación tiene el nivel «Práctica prohibida». Obligación en el catálogo para todo sistema en el ámbito | **Sistemas de IA** › Empezar con un cuestionario › Finalidad prevista; ficha › Editar › paso 3; **Administración** › Catálogos › Obligaciones | Las dos prácticas que añade el Ómnibus (art. 5.1, letras b bis y b ter), aplicables desde el 2 de diciembre de 2026. No he comprobado qué bloquea la aplicación cuando se marca una práctica |

# Clasificación, papeles y calendario

De la clasificación y del papel de la organización depende qué obligaciones y qué expedientes pide la aplicación en cada sistema.

| **Obligación** | **Estado** | **Cómo lo soporta** | **Dónde se ve en la aplicación** | **Qué falta** |
|----|----|----|----|----|
| **Art. 3 · Papel de la organización frente al sistema** | **Soportado** | Cinco papeles que se pueden combinar: proveedor, responsable del despliegue, importador, distribuidor y representante autorizado. El papel decide qué obligaciones y qué expedientes se piden. Aviso cuando los papeles declarados difieren de los que sugiere el motor | Ficha › Editar › paso 5, «Tu papel frente a este sistema»; **Sistemas de IA** › Empezar con un cuestionario › Posición en la cadena | Nada |
| **Art. 6.1 y anexo I · Alto riesgo por producto o componente de seguridad** | **Parcial** | Tres supuestos: componente de seguridad de un producto, producto regulado por la legislación del anexo I y evaluación de la conformidad por terceros | Ficha › Editar › paso 3, Supuestos clase 2 · Bloque A; **Sistemas de IA** › Empezar con un cuestionario › Finalidad prevista | Indicar qué acto del anexo I se aplica. Las precisiones del Ómnibus sobre qué es un componente de seguridad (art. 6, apartados 1 bis a 1 quater) |
| **Art. 6.2 y anexo III · Alto riesgo por ámbito de uso** | **Soportado** | Los ocho ámbitos del anexo III con sus supuestos. El motor clasifica, cita el fundamento (por ejemplo, art. 6.2 y anexo III, punto 4.a) y guarda cada clasificación como versión con autor, fecha y notas. Clasificación asistida por IA y revisión manual. La función Legal revisa la clasificación | Ficha › pestaña Obligaciones AI Act › Clasificación e Historial de clasificaciones; ficha › Editar › paso 3 | Al cambiar los supuestos, la nueva clasificación queda «pendiente de reconciliación» y no he encontrado dónde se resuelve (ver hallazgos) |
| **Art. 6.3 y 6.4 · Excepción para sistemas del anexo III** | **Soportado** | Pregunta específica con las cuatro condiciones del art. 6.3, la comprobación de que el sistema no elabora perfiles y una justificación obligatoria. Obligación 6.4 en el catálogo. La ficha recoge también si el proveedor declara esta excepción | Ficha › Editar › paso 3, Excepción del Art. 6.3; ficha › tarjeta Clasificación del proveedor | El registro que acompaña a la excepción se trata en el art. 49.2 |
| **Art. 25.1 · Cambio de papel a proveedor** | **Soportado** | Tres preguntas sobre el sistema de alto riesgo: si lleva el nombre o la marca de la organización, si se ha modificado sustancialmente y si se ha cambiado su finalidad prevista. Aviso en el selector de papel | Ficha › Editar › paso 3, Cambio de rol a proveedor (Art. 25), y paso 5 | Nada |
| **Art. 25.2 a 25.4 · Cooperación en la cadena de valor** | **Solo registro** | Obligación en el catálogo | Ficha › pestaña Obligaciones AI Act | Acuerdo escrito con los terceros que suministran componentes o modelos (25.4) y, tras el Ómnibus, la información y el acceso técnico que el proveedor inicial debe dar al nuevo (25.2) |
| **Arts. 111 y 113 · Calendario de aplicación y régimen transitorio** | **No soportado** | Nada. La ficha tiene fecha de despliegue, pero no he visto que el motor la use | Nada | Fecha desde la que cada obligación se aplica al sistema (tras el Ómnibus, 2 de diciembre de 2027 para el anexo III y 2 de agosto de 2028 para el anexo I) y el régimen de los sistemas ya introducidos en el mercado (art. 111) |

# Requisitos de los sistemas de alto riesgo

Los cumple el proveedor. La aplicación los propone cuando la organización declara ese papel en un sistema de alto riesgo.

| **Obligación** | **Estado** | **Cómo lo soporta** | **Dónde se ve en la aplicación** | **Qué falta** |
|----|----|----|----|----|
| **Art. 8 · Cumplimiento de los requisitos** | **Solo registro** | Obligación en el catálogo | Ficha › pestaña Obligaciones AI Act | El artículo remite a los requisitos de los arts. 9 a 15 |
| **Art. 9 · Sistema de gestión de riesgos** | **Soportado** | Evaluación de riesgos por modos de fallo (FMEA) y plan de tratamiento con decisión por modo de fallo, controles, riesgo residual, aprobación por niveles y revisiones periódicas. El plan muestra un «suelo AI Act». El apartado IV.5 del Anexo IV se alimenta de la evaluación y del plan | **Riesgos y tratamiento** › Evaluaciones; **Riesgos y tratamiento** › Planes; ficha › Acciones rápidas › Eval. riesgos | Pruebas para elegir las medidas de gestión de riesgos (art. 9.6 a 9.8): no tienen función propia |
| **Art. 10 · Datos y gobernanza de datos** | **Parcial** | La ficha recoge fuentes, categorías de datos y si los datos de entrenamiento están documentados. Apartado IV.2.d del Anexo IV. Tipos de evidencia para el informe de sesgo y equidad y para la calidad de los datos | Ficha › Editar › paso 4; expediente › Documentación técnica › IV.2.d; **Administración** › Catálogos › Obligación ↔ Evidencia | Prácticas de gobernanza del art. 10.2 (diseño, recogida, preparación, examen de sesgos, lagunas). Los módulos «Linaje de datos y modelos» y «Deriva y equidad» están en construcción |
| **Art. 11 y anexo IV · Documentación técnica** | **Soportado** | Expediente con los apartados del anexo IV. Una parte se rellena con la ficha, la evaluación de riesgos y el historial del sistema, y el resto se redacta. Indica los apartados obligatorios que faltan, pasa por revisión y genera un PDF inmutable con huella que queda como evidencia | Ficha › Acciones rápidas › Anexo IV | El formulario simplificado para pymes que prevé el Ómnibus, pendiente de que la Comisión lo publique |
| **Art. 12 · Conservación de registros** | **Parcial** | La ficha recoge si el sistema registra su actividad (sí, parcial, no) y la integración MLOps. Tipo de evidencia «Registro de monitorización» | Ficha › Editar › pasos 5 y 7; ficha › pestaña Ficha técnica | Descripción de qué eventos registra el sistema y cómo permiten la trazabilidad que pide el artículo |
| **Art. 13 · Transparencia e información a los responsables del despliegue** | **Parcial** | Apartado IV.1.h del Anexo IV para las instrucciones de uso, campo de explicabilidad en la ficha y tipo de evidencia «Instrucciones de uso» | Expediente › Documentación técnica › IV.1.h; ficha › Editar › paso 5 | Plantilla de instrucciones de uso con el contenido del art. 13.3 |
| **Art. 14 · Supervisión humana** | **Soportado** | Responsable de supervisión humana y suplente por sistema, obligatorios en alto riesgo: sin responsable no se puede enviar la evaluación de riesgos. Modalidad de supervisión y medidas de vigilancia documentadas. Registro de cada decisión humana (confirma, modifica, rechaza o no usa el resultado) por API o CSV, con informe que se guarda como evidencia | Ficha › tarjetas Responsables y Supervisión documentada; **Operación** › Supervisión humana | Nada |
| **Art. 15 · Precisión, solidez y ciberseguridad** | **Parcial** | La ficha recoge si se han hecho pruebas adversarias. Apartados IV.2.g, IV.2.h y IV.4 del Anexo IV. La función de seguridad de la información valida los controles de seguridad del plan de tratamiento. Tipos de evidencia para validación, pruebas y ciberseguridad | Ficha › Editar › paso 7; expediente › Documentación técnica; **Administración** › Organización › Gobernanza | Niveles de precisión declarados y su seguimiento. Los módulos «Deriva y equidad» y «Telemetría y evaluación» están en construcción o en prueba |

# Obligaciones de proveedores, importadores y distribuidores

| **Obligación** | **Estado** | **Cómo lo soporta** | **Dónde se ve en la aplicación** | **Qué falta** |
|----|----|----|----|----|
| **Art. 16 · Obligaciones de los proveedores** | **Solo registro** | Obligación en el catálogo, que agrupa las demás del proveedor | Ficha › pestaña Obligaciones AI Act | Nombre, marca y datos de contacto en el sistema (16.b) y requisitos de accesibilidad (16.l) |
| **Art. 17 · Sistema de gestión de la calidad** | **Solo registro** | Obligación en el catálogo. La organización puede designar una función de calidad, que aprueba la documentación técnica | Ficha › pestaña Obligaciones AI Act; **Administración** › Organización › Gobernanza | Los aspectos que debe documentar el sistema de gestión de la calidad (art. 17.1). No he visto relación entre este artículo y el módulo ISO 42001 de la aplicación. **Corregido en parte el 31 de diciembre de 2026:** la Descripción del sistema de gestión, en ISO 42001 › Documentos, incluye un bloque opcional con los aspectos del art. 17.1 si la organización es proveedora de algún sistema de alto riesgo. Con todos redactados y el documento vigente, la aplicación propone dar por resuelta la obligación en esos sistemas. La lista de aspectos está pendiente de revisión normativa |
| **Art. 18 · Conservación de la documentación** | **Parcial** | Los PDF de los expedientes se registran como evidencia y, según la pantalla, no se pueden borrar durante diez años. Plazos de conservación declarados por categoría | Expedientes › Entregables; **Administración** › Organización › Operaciones › Políticas de retención | Los plazos de la organización son una declaración: la pantalla avisa de que el borrado depende de la infraestructura. La recomendación para las evidencias era de 7 años y citaba el art. 72. **Corregido el 30 de diciembre de 2026:** indica diez años y cita el art. 18, y avisa si la organización es proveedora de un sistema de alto riesgo y su plazo es menor |
| **Art. 19 · Archivos de registro generados automáticamente** | **Solo registro** | Obligación en el catálogo. La tarjeta «Registro de logs» de la ficha cita el art. 26.6, del responsable del despliegue | Ficha › pestaña Obligaciones AI Act | Dónde conserva el proveedor los registros, durante cuánto tiempo y con qué evidencia |
| **Art. 20 · Medidas correctoras y obligación de información** | **Parcial** | Las acciones correctivas de un incidente se crean como tareas. Los requerimientos de la autoridad admiten el tipo «Medidas correctoras» | **Operación** › Incidentes › detalle › Acciones correctivas; **Operación** › Incidentes › Requerimientos | Retirada, desactivación o recuperación del sistema y aviso a distribuidores, responsables del despliegue, representante autorizado e importadores |
| **Art. 21 · Cooperación con las autoridades competentes** | **Soportado** | Registro de requerimientos de la autoridad con referencia, tipo, plazo de respuesta, responsable, incidente y sistemas relacionados. Crea la tarea de respuesta y guarda la respuesta con sus evidencias | **Operación** › Incidentes › Requerimientos | La pantalla cita solo el art. 26.12, del responsable del despliegue |
| **Art. 22 · Representantes autorizados de los proveedores** | **Solo registro** | Obligación en el catálogo y papel «Representante autorizado». La ficha para el registro UE tiene un apartado para sus datos | Ficha › Editar › paso 5; expediente › Ficha para el registro UE › VIII.A.3 | Mandato escrito y tareas que cubre |
| **Art. 23 · Obligaciones de los importadores** | **Solo registro** | Obligación en el catálogo y papel «Importador» | Ficha › Editar › paso 5; **Administración** › Catálogos › Obligaciones | Lista de comprobaciones previas a la introducción en el mercado. No he probado un sistema con este papel |
| **Art. 24 · Obligaciones de los distribuidores** | **Solo registro** | Obligación en el catálogo y papel «Distribuidor» | Ficha › Editar › paso 5; **Administración** › Catálogos › Obligaciones | Lista de comprobaciones previas a la comercialización. No he probado un sistema con este papel |

# Obligaciones del responsable del despliegue

Se aplican a los sistemas de alto riesgo que la organización usa bajo su propia autoridad. Antes de pasar el sistema a Producción, la aplicación muestra un plan de despliegue con ocho comprobaciones que resume varias de estas obligaciones.

| **Obligación** | **Estado** | **Cómo lo soporta** | **Dónde se ve en la aplicación** | **Qué falta** |
|----|----|----|----|----|
| **Art. 26.1 · Uso conforme a las instrucciones** | **Parcial** | Las instrucciones de uso del proveedor se adjuntan como evidencia y pasan por revisión. Comprobación en el plan de despliegue. La ficha recoge el uso previsto y los usos prohibidos | Expediente › Documentación técnica del proveedor; ficha › Plan de despliegue; ficha › pestaña Ficha técnica | Medidas técnicas y organizativas con las que se asegura ese uso |
| **Art. 26.2 · Supervisión humana por personas competentes** | **Soportado** | Responsable de supervisión y suplente, formación de tipo «Supervisión de un sistema (Art. 26.2)» en la ficha del miembro y tarjeta de supervisión documentada. Comprobación en el plan de despliegue | Ficha › tarjetas Responsables y Supervisión documentada; **Administración** › Usuarios y roles › detalle del miembro | Nada |
| **Art. 26.4 · Datos de entrada** | **Soportado** | Declaración de qué datos espera el sistema, sus fuentes, los controles de calidad y representatividad, quién los controla y cada cuántos meses se verifican. Obligatoria en alto riesgo. El paso «Vigente» exige tenerla verificada en plazo | Ficha › Datos de entrada y vigilancia | Nada |
| **Art. 26.5 · Vigilancia del funcionamiento, aviso y suspensión** | **Soportado** | Indicadores de vigilancia (tasa de error, deriva, discordancia de la supervisión humana, uso fuera de finalidad, quejas), frecuencia de revisión y responsable. Suspensión del uso con fecha y motivo, que pide los avisos al proveedor o distribuidor y a la autoridad. Los incidentes distinguen el papel de responsable del despliegue | Ficha › Datos de entrada y vigilancia; ficha › tarjeta Uso del sistema; **Operación** › Incidentes | No he comprobado cómo quedan registrados los avisos: no he suspendido ningún sistema |
| **Art. 26.6 · Conservación de los archivos de registro** | **Soportado** | Tarjeta «Registro de logs»: quién controla los registros, dónde se guardan, meses de conservación, evidencia y última verificación. Se da por completa con al menos 6 meses de conservación, evidencia válida y verificación en los últimos 12 meses | Ficha › tarjeta Registro de logs | Nada |
| **Art. 26.7 · Información a los trabajadores y a sus representantes** | **Solo registro** | Obligación en el catálogo y comprobación en el plan de despliegue | Ficha › pestaña Obligaciones AI Act; ficha › Plan de despliegue | Registro de a quién se informó, cuándo y con qué texto |
| **Art. 26.8 · Registro cuando el responsable del despliegue es una autoridad pública** | **Parcial** | Campo para el número o la URL del registro del proveedor en la base de datos de la UE y comprobación en el plan de despliegue. Obligación en el catálogo, que el motor propone cuando la organización es un organismo público | Expediente › Ficha para el registro UE del proveedor; ficha › Plan de despliegue | Ficha con los datos que registra la propia autoridad pública (anexo VIII, sección C) |
| **Art. 26.9 · Evaluación de impacto relativa a la protección de datos** | **Soportado** | Expediente DPIA con los apartados del art. 35 del RGPD. Una parte se rellena con la ficha. Consulta al DPO, aprobación del responsable del tratamiento y PDF como evidencia | Expediente › DPIA; **Administración** › Flujos de aprobación | Nada |
| **Art. 26.10 · Identificación biométrica remota en diferido** | **Solo registro** | Obligación en el catálogo | **Administración** › Catálogos › Obligaciones | Autorización, registro de cada uso e informes anuales |
| **Art. 26.11 · Información a las personas afectadas** | **Solo registro** | Obligación en el catálogo y comprobación en el plan de despliegue | Ficha › pestaña Obligaciones AI Act; ficha › Plan de despliegue | Texto informativo y constancia de su entrega |
| **Art. 26.12 · Cooperación con las autoridades competentes** | **Soportado** | Registro de requerimientos de la autoridad (ver art. 21) | **Operación** › Incidentes › Requerimientos | Nada |
| **Art. 27 · Evaluación de impacto relativa a los derechos fundamentales** | **Soportado** | Expediente con los apartados del art. 27: procesos, periodo y frecuencia de uso, personas afectadas, riesgos, supervisión humana, medidas, vigencia, notificación a la autoridad y relación con la DPIA. Toma datos de la ficha, de la evaluación de riesgos y de la DPIA. Dictamen del DPO, aprobación del Comité de IA y PDF como evidencia. Se puede redactar como buena práctica cuando no es obligatoria | Expediente › FRIA; **Administración** › Flujos de aprobación | El apartado 27.4 conserva la redacción anterior al Ómnibus, que ahora permite remitirse a la DPIA. La he visto solo en modo voluntario: con la reclasificación pendiente figuraba como «no aplica» |

# Evaluación de la conformidad y registro

Obligaciones del proveedor de un sistema de alto riesgo.

| **Obligación** | **Estado** | **Cómo lo soporta** | **Dónde se ve en la aplicación** | **Qué falta** |
|----|----|----|----|----|
| **Arts. 40 a 42 · Normas armonizadas y presunción de conformidad** | **Solo registro** | Obligación en el catálogo (art. 40) y apartado IV.7 del Anexo IV para listar las normas aplicadas | Ficha › pestaña Obligaciones AI Act; expediente › Documentación técnica › IV.7 | Relación entre cada requisito y la norma que lo cubre |
| **Arts. 43 y 44 · Evaluación de la conformidad y certificados** | **Solo registro** | Obligación en el catálogo. La ficha tiene un campo de estado de certificación o conformidad, y la ficha para el registro UE recoge el certificado del organismo notificado | Ficha › Editar › paso 7; expediente › Ficha para el registro UE › VIII.A.8 y VIII.A.9 | Procedimiento elegido (control interno u organismo notificado), su resultado y la nueva evaluación tras una modificación sustancial |
| **Art. 47 · Declaración UE de conformidad** | **Solo registro** | Obligación en el catálogo y tipo de evidencia «Declaración de conformidad UE». El Anexo IV y la ficha para el registro UE piden su copia | Ficha › pestaña Obligaciones AI Act; expedientes › IV.8 y VIII.A.11 | Plantilla con el contenido del anexo V |
| **Art. 48 · Marcado CE** | **Solo registro** | Obligación en el catálogo | Ficha › pestaña Obligaciones AI Act | Constancia de dónde y cómo se coloca el marcado |
| **Art. 49.1 y anexo VIII, sección A · Registro en la base de datos de la UE** | **Soportado** | Ficha con los trece puntos de la sección A. Toma datos de la organización y de la ficha del sistema, indica lo que falta, pasa por revisión y genera PDF. Anota la presentación en la base de datos una vez aprobada | Ficha › Acciones rápidas › Ficha registro UE | La presentación en la base de datos de la UE se hace fuera. En el sistema de prueba el domicilio del proveedor sale como «\[object Object\]» |
| **Art. 49.2 y anexo VIII, sección B · Registro de sistemas con la excepción del art. 6.3** | **Solo registro** | Obligación 6.4 en el catálogo, que incluye el registro | **Administración** › Catálogos › Obligaciones | No he podido comprobar si la ficha de registro cambia a la sección B cuando se invoca la excepción. El Ómnibus suprime sus puntos 7 y 9 |

# Obligaciones de transparencia

Se aplican aunque el sistema no sea de alto riesgo. El motor detecta el supuesto con las respuestas de la ficha y añade la obligación al sistema.

| **Obligación** | **Estado** | **Cómo lo soporta** | **Dónde se ve en la aplicación** | **Qué falta** |
|----|----|----|----|----|
| **Art. 50.1 · Informar de que se interactúa con un sistema de IA** | **Solo registro** | El motor añade la obligación cuando el sistema interactúa directamente con personas | Ficha › Editar › paso 2; ficha › pestaña Obligaciones AI Act | Constancia de cómo se informa. La obligación es del proveedor y en la organización de prueba figura en un sistema en el que la organización es responsable del despliegue |
| **Art. 50.2 · Marcado del contenido sintético** | **Solo registro** | Obligación en el catálogo. La ficha pregunta si el sistema genera o transforma contenido | Ficha › Editar › paso 3, Supuestos clase 3; **Administración** › Catálogos › Obligaciones | Técnica de marcado usada y su verificación. El plazo del art. 111.4 para los sistemas anteriores al 2 de agosto de 2026 (2 de diciembre de 2026) no aparece |
| **Art. 50.3 · Reconocimiento de emociones y categorización biométrica** | **Solo registro** | Obligación en el catálogo | **Administración** › Catálogos › Obligaciones | Constancia de la información dada a las personas expuestas |
| **Art. 50.4 · Ultrasuplantaciones y textos de interés público** | **Solo registro** | Obligación en el catálogo. La ficha pregunta si el sistema genera ultrasuplantaciones o textos para informar al público | Ficha › Editar › paso 3, Supuestos clase 3; **Administración** › Catálogos › Obligaciones | Constancia del etiquetado y, en los textos, de la revisión humana o el control editorial |
| **Art. 50.5 · Momento y forma de la información** | **No soportado** | Nada | Nada | Comprobación de que la información se da de forma clara, como tarde en la primera interacción y con los requisitos de accesibilidad |

# Modelos de IA de uso general

Solo para organizaciones que desarrollan un modelo de IA de uso general y lo introducen en el mercado.

| **Obligación** | **Estado** | **Cómo lo soporta** | **Dónde se ve en la aplicación** | **Qué falta** |
|----|----|----|----|----|
| **Arts. 51 y 52 · Modelos con riesgo sistémico y notificación a la Comisión** | **Parcial** | La ficha pregunta si la organización desarrolla un modelo de IA de uso general, su cómputo de entrenamiento (más o menos de 10^25 FLOP, o designado por la Comisión) y si se publica con licencia libre. El motor indica «Modelo con riesgo sistémico» cuando procede | Ficha › Editar › paso 3, Modelo de IA de uso general | Notificación a la Comisión en el plazo de dos semanas (art. 52.1) |
| **Art. 53 · Obligaciones de los proveedores de modelos de IA de uso general** | **Parcial** | Obligación en el catálogo y expediente «Ficha del modelo», con su política de aprobación | Ficha › pestaña Obligaciones AI Act; expediente › Ficha del modelo; **Administración** › Flujos de aprobación | No he podido abrir la ficha del modelo: con la reclasificación pendiente figuraba como «no aplica». No he visto dónde documentar la política de derechos de autor ni el resumen de los contenidos de entrenamiento |
| **Art. 54 · Representantes autorizados de los proveedores de modelos** | **Solo registro** | Obligación en el catálogo | **Administración** › Catálogos › Obligaciones | Mandato escrito y tareas que cubre |
| **Art. 55 · Obligaciones de los modelos con riesgo sistémico** | **Solo registro** | Obligación en el catálogo, que el motor propone cuando el modelo supera el umbral de cómputo | Ficha › pestaña Obligaciones AI Act | Evaluación del modelo, pruebas adversarias, mitigación de riesgos sistémicos, incidentes graves y ciberseguridad del modelo |

# Vigilancia poscomercialización, incidentes y pruebas

| **Obligación** | **Estado** | **Cómo lo soporta** | **Dónde se ve en la aplicación** | **Qué falta** |
|----|----|----|----|----|
| **Art. 72 · Vigilancia poscomercialización** | **Soportado** | Expediente «Plan de vigilancia poscomercialización» en seis bloques: objeto, datos que se recopilan, fuentes, análisis, acciones derivadas e integración con otros sistemas de vigilancia. Revisión, aprobación y PDF como evidencia. El Anexo IV lo pide en el apartado IV.9 | Ficha › Acciones rápidas › Vigilancia poscom. | Todo el plan se redacta a mano: no toma los indicadores de la vigilancia del funcionamiento. La Comisión debe publicar un modelo antes del 2 de septiembre de 2027 (art. 72.3 tras el Ómnibus) |
| **Art. 73 · Notificación de incidentes graves** | **Soportado** | Cualquier usuario da parte del incidente. El equipo lo clasifica según el art. 3.49 y la aplicación calcula el plazo (15, 10 o 2 días) desde que la organización tuvo conocimiento. Recoge el nexo causal, el papel de la organización, las acciones correctivas como tareas, la causa raíz y el impacto | **Operación** › Incidentes | El informe a la autoridad se prepara y se envía fuera. No contempla la notificación a la Oficina de IA que añade el Ómnibus para algunos proveedores (art. 75.1 bis) |
| **Arts. 60 y 61 · Pruebas en condiciones reales** | **No soportado** | Nada | Nada | Plan de la prueba, registro, consentimiento informado y supervisión |

# Derechos de las personas

| **Obligación** | **Estado** | **Cómo lo soporta** | **Dónde se ve en la aplicación** | **Qué falta** |
|----|----|----|----|----|
| **Art. 85 · Reclamación ante la autoridad de vigilancia del mercado** | **Parcial** | Lo que la autoridad traslade a la organización se registra como requerimiento. La vigilancia del funcionamiento admite un indicador de quejas | **Operación** › Incidentes › Requerimientos; ficha › Datos de entrada y vigilancia | Canal propio para recibir y tramitar reclamaciones de las personas afectadas. La ficha solo pregunta si existe |
| **Art. 86 · Derecho a explicación de decisiones tomadas individualmente** | **Solo registro** | Obligación en el catálogo, que el motor añade a los sistemas de alto riesgo del anexo III. La ficha recoge si el sistema tiene mecanismos de explicabilidad | Ficha › pestaña Obligaciones AI Act; ficha › Editar › paso 5 | Registro de las solicitudes de explicación y de las respuestas |
| **Art. 87 · Denuncia de infracciones y protección de los denunciantes** | **Solo registro** | Obligación en el catálogo | Ficha › pestaña Obligaciones AI Act | Relación con el canal interno de información de la organización |

# Otros hallazgos para el equipo de producto

- Tras editar la ficha de un sistema, la clasificación propuesta (v2) queda «pendiente de reconciliación». Aparece en el historial con sus cambios en obligaciones, pero no hay ningún control para aceptarla o rechazarla, y los botones «Clasificar con IA» y «Revisar clasificación» quedan desactivados. Los expedientes de proveedor (Anexo IV, registro UE, vigilancia poscomercialización) sí se activan con el nuevo papel, mientras que la pestaña de obligaciones, la FRIA y la ficha del modelo esperan a la reconciliación.
- En la lista de prácticas prohibidas del cuestionario, de la ficha y del catálogo faltan las letras b bis y b ter del art. 5.1, aplicables desde el 2 de diciembre de 2026.
- En el art. 4, el catálogo dice que proveedores y responsables del despliegue «deben garantizar un nivel suficiente» de alfabetización. Tras el Ómnibus la obligación es adoptar medidas para apoyarla, sin garantizar un nivel concreto a cada persona.
- «Revisar clasificación» muestra como obligaciones resultantes los arts. 9 a 16, 43 y 49, que son del proveedor, en un sistema en el que la organización solo es responsable del despliegue. La pestaña de obligaciones del mismo sistema lista las del art. 26.
- El art. 50.1 es una obligación del proveedor y aparece asignado a un sistema en el que la organización es responsable del despliegue. En la cabecera de ese sistema se lee «Sin aplicación Anexo III ni Art. 50» junto a esa obligación.
- Los sistemas clasificados con el motor anterior («Pendiente de revisar con el motor nuevo») no tienen ninguna obligación asignada, tampoco la del art. 4, que el catálogo marca para todo sistema en el ámbito.
- Ficha para el registro UE: el domicilio del proveedor sale como «\[object Object\]» (apartado VIII.A.1).
- Organización › Operaciones recomienda conservar las evidencias 7 años y cita el art. 72, que no fija ningún plazo. El art. 18 fija diez años para la documentación del proveedor. **Corregido el 30 de diciembre de 2026:** indica diez años y cita el art. 18. El plazo guardado no cambia, pero se avisa a las organizaciones proveedoras de alto riesgo que tengan uno menor.
- El alta del sistema atribuye al RIA requisitos que no contiene: revisión del DPO antes del despliegue «por el Art. 26», registro automático de actividad «para sistemas que afectan a personas» por el art. 12 (el artículo se refiere a los sistemas de alto riesgo) y mecanismo de reclamación para las personas afectadas por el art. 13 (trata de la información del proveedor al responsable del despliegue). **\[VERIFICAR\]** con el equipo de producto qué artículo quiere citar en cada caso. **Corregido el 30 de diciembre de 2026:** el art. 12 se limita a los sistemas de alto riesgo, y la revisión del DPO y el mecanismo de reclamación son recomendaciones sin artículo. La explicabilidad, que citaba el art. 13, también. Sigue pendiente decidir qué artículo citar para las reclamaciones y la explicabilidad.
- El apartado 27.4 de la FRIA dice que complementa a la DPIA y no la sustituye. Tras el Ómnibus, la FRIA puede remitirse a las secciones de la DPIA o incluirlas.
- Varios nombres del catálogo no siguen el texto oficial en español: «modelos de propósito general» (el RIA dice «modelos de IA de uso general»), «Exactitud, robustez y ciberseguridad» («Precisión, solidez y ciberseguridad»), «Medidas correctivas» («Medidas correctoras») y «ultrafalsificaciones» («ultrasuplantaciones», que es el término que sí usa el cuestionario). Buena parte de las entradas está escrita sin tildes.
- Quedan textos en inglés en la clasificación: «Roles declarados (deployer, provider) distintos de los sugeridos (deployer)» y la etiqueta «suggested» en los cambios de obligaciones.
- El tamaño de la organización (micro, pequeña, mediana, grande) no se usa para las simplificaciones que el RIA da a las pymes y, tras el Ómnibus, a las pequeñas empresas de mediana capitalización (arts. 11.1, 17.2, 63 y 99).
- Algunos textos de la aplicación siguen diciendo «Fluxion»: los expedientes («no por las pantallas de Fluxion»), las notificaciones y el enlace de registro.

# Alcance de esta revisión

- Revisión del 1 de diciembre de 2026 en la aplicación publicada, con un usuario de rol Responsable del SGAI. Con ese rol no se ven los ajustes de canales de aviso, seguridad, auditoría ni API.
- Se han abierto el dashboard, el cuestionario preliminar, el alta y la edición de sistemas (los siete pasos), la pestaña Obligaciones AI Act, la revisión de la clasificación, el plan de despliegue, los expedientes (Anexo IV, ficha para el registro UE, plan de vigilancia poscomercialización, FRIA, DPIA), datos de entrada y vigilancia, incidentes, requerimientos, supervisión humana, usuarios, organización, aprobaciones, análisis de gaps y los catálogos de obligaciones y de correspondencias con evidencias.
- Para ver las funciones del proveedor se cambió durante la revisión el sistema ficticio «PRUEBA RSM - Filtro de currículos (alto riesgo)»: se le añadió el papel de proveedor y se marcó que la organización es un organismo público y que desarrolla un modelo de IA de uso general con riesgo sistémico. Al terminar se devolvió a su configuración original (responsable del despliegue). No se ha cambiado ningún otro sistema.
- En ese sistema quedan una reclasificación v2 pendiente de reconciliación, un aviso de «Reevaluación necesaria» con su tarea y los borradores de los expedientes abiertos, entre ellos una FRIA redactada como buena práctica.
- No se ha podido ver el contenido de la ficha del modelo, la FRIA como documento obligatorio, un sistema con papel de importador o distribuidor, el efecto de marcar una práctica prohibida o una exclusión del art. 2, ni las secciones B y C del anexo VIII.
- Base legal: Reglamento (UE) 2024/1689 en el texto del DOUE de 12 de julio de 2024 (carpeta Conocimientos/Normativa) y artículo 1 del Reglamento (UE) 2026/1744, leído completo en EUR-Lex en la versión en español. Se contrastan numeración, títulos y contenido de los artículos; el texto legal no se reproduce.
