RSM España Risk Advisory Services

> **REG TECH**
>
> **CompaaS IA**
>
> Trazabilidad con la ISO/IEC 42001

**Revisión del 19 de noviembre de 2026**\
Documento interno de trabajo\
Comparación de la ISO/IEC 42001 con la aplicación CompaaS IA

> **ESTADO DEL DOCUMENTO**
>
> Revisión hecha el 19 de noviembre de 2026 en la aplicación publicada (fluxion-ai.es), sobre la organización de prueba cargada, más un sistema de alto riesgo ficticio dado de alta para la revisión. Numeración y nombres de cláusulas y controles contrastados con la UNE-ISO/IEC 42001:2025; el texto de la norma no se reproduce. Borrador interno, sin validar con RSM ni con el equipo de CompaaS IA.
>
> Actualización del 30 de diciembre de 2026: se han puesto al día los nombres y las ubicaciones de las pantallas tras el rediseño de la aplicación. Los estados, lo que falta, los hallazgos y el alcance son los de la revisión original: no recogen las funciones añadidas ni corregidas desde entonces, salvo nueve hallazgos ya corregidos, en todo o en parte, que llevan su nota: las cláusulas que sigue la pantalla Sistema de gestión, la evidencia que pide la auditoría interna (9.2), la comparación del plan de tratamiento con el anexo A (6.1.3), el compromiso de la dirección (5.1 y, en parte, 7.1), la cita del MFA, los nombres de cinco controles del anexo A, la cita del mecanismo de reclamación, la tarjeta de dependencias externas y la política de IA como documento (5.2, 7.5 y A.2.2 a A.2.4, en parte).

**CONTENIDO**

[Cómo leer el estado](#cómo-leer-el-estado)

[Resumen](#resumen)

[Capítulo 4 · Contexto de la organización](#capítulo-4--contexto-de-la-organización)

[Capítulo 5 · Liderazgo](#capítulo-5--liderazgo)

[Capítulo 6 · Planificación](#capítulo-6--planificación)

[Capítulo 7 · Apoyo](#capítulo-7--apoyo)

[Capítulo 8 · Operación](#capítulo-8--operación)

[Capítulo 9 · Evaluación del desempeño](#capítulo-9--evaluación-del-desempeño)

[Capítulo 10 · Mejora](#capítulo-10--mejora)

[Anexo A · Controles](#anexo-a--controles)

[Otros hallazgos para el equipo de producto](#otros-hallazgos-para-el-equipo-de-producto)

[Alcance de esta revisión](#alcance-de-esta-revisión)

Cada cláusula de los capítulos 4 a 10 y cada control del anexo A de la UNE-ISO/IEC 42001:2025, con el estado de soporte en la aplicación, cómo lo soporta, dónde se ve y qué falta. Revisión hecha en la aplicación (fluxion-ai.es) sobre la organización de prueba cargada, más un sistema de alto riesgo ficticio dado de alta para la revisión.

# Cómo leer el estado

| **Estado** | **Qué significa** |
|----|----|
| **Soportado** | La aplicación tiene una función propia que hace el trabajo que pide el requisito y deja evidencia (expediente, evaluación, acta, registro con historial). |
| **Parcial** | Hay funciones que cubren una parte del requisito. La otra parte hay que llevarla fuera de la aplicación y adjuntarla como evidencia, o no tiene dónde ir. |
| **Solo registro** | La aplicación solo permite marcar el estado del requisito, nombrar un responsable, escribir notas y adjuntar evidencias. El trabajo en sí (redactar la política, planificar la auditoría…) se hace fuera. |
| **No soportado** | El requisito no aparece en la aplicación: no hay pantalla, campo ni entrada en el catálogo de obligaciones. |

# Resumen

| **Bloque** | **Soportado** | **Parcial** | **Solo registro** | **No soportado** |
|----|----|----|----|----|
| **Cláusulas 4 a 10 (27 requisitos)** | 8 | 11 | 4 | 4 |
| **Controles del anexo A (38)** | 8 | 19 | 11 | 0 |

- Lo mejor resuelto es la parte operativa por sistema: evaluación de riesgos (FMEA), plan de tratamiento con aprobación por niveles, evaluación de impacto (AISIA), incidentes, uso previsto, vigilancia del funcionamiento y la revisión por la dirección, cuyo orden del día se rellena con datos de la propia aplicación.
- Varias funciones que sirven para el anexo A están pensadas para el RIA y solo se activan en sistemas de alto riesgo: el plan de despliegue, la documentación técnica del Anexo IV y la tarjeta de registro de logs. Se han comprobado con un sistema de alto riesgo de prueba. En un sistema de riesgo limitado o mínimo no aparecen o figuran como «no aplica», así que para esos sistemas el control queda cubierto solo en parte.
- La Declaración de Aplicabilidad lleva los 38 controles del anexo A con aplicabilidad, justificación, estado, propietario, evidencia, sistemas en el alcance, versión, historial y aprobación por la revisión por la dirección. Por eso ningún control del anexo A queda sin soporte: como mínimo tiene ese registro.
- Lo más débil es el sistema de gestión a nivel de organización. Contexto y partes interesadas (4.1 y 4.2), planificación de cambios (6.3), toma de conciencia (7.3) y comunicación (7.4) no aparecen. La política de IA, los objetivos, los recursos del sistema de gestión y la auditoría interna solo tienen un registro de estado y evidencia. **Corregido en parte el 30 de diciembre de 2026:** la política de IA se redacta, se aprueba y se versiona en la aplicación. Desde el 31 de diciembre de 2026, el contexto y las partes interesadas se registran en ISO 42001 › Contexto.
- El catálogo de obligaciones de la aplicación (Administración › Catálogos › Obligaciones, filtro ISO 42001) solo tiene 10 cláusulas: 6.1.4, 6.2, 7.1, 7.2, 8.1, 8.2, 9.1, 9.2, 9.3 y 10.2. Algunas que la aplicación sí resuelve con funciones propias (6.1.2, 6.1.3, 8.3, 8.4) no cuentan en el indicador «cláusulas resueltas» de la pantalla Sistema de gestión. **Corregido el 30 de diciembre de 2026:** la pantalla sigue las 27 cláusulas de los capítulos 4 a 10 y todas cuentan. El catálogo tiene 11, con la 5.2; el texto de las demás está en la propia aplicación.
- Para preparar una certificación con CompaaS IA, la organización tendría que redactar fuera de la aplicación al menos el análisis de contexto y partes interesadas, el documento de alcance, la política de IA, los objetivos, el plan de comunicación, el programa de auditoría interna y el procedimiento de no conformidades, y adjuntarlos como evidencia. **Corregido en parte el 30 de diciembre de 2026:** la política de IA ya se puede redactar en la aplicación. Desde el 31 de diciembre de 2026, también se registran en ella el contexto y las partes interesadas.

# Capítulo 4 · Contexto de la organización

| **Requisito** | **Estado** | **Cómo lo soporta** | **Dónde se ve en la aplicación** | **Qué falta** |
|----|----|----|----|----|
| **4.1 Contexto de la organización** | **Parcial** | Sector, país, tamaño, presencia en la UE, marcos normativos activos (AI Act, ISO 42001, RGPD, DORA, ENS, MDR/IVDR) y apetito al riesgo de la organización. Uso previsto y rol de la organización en cada sistema | **Administración** › Organización › Perfil regulatorio; ficha del sistema › cabecera y **Ficha técnica** | Registro de cuestiones externas e internas, incluida la valoración del cambio climático que pide la norma. No figura en el catálogo de obligaciones. **Corregido el 31 de diciembre de 2026:** ISO 42001 › Contexto recoge las cuestiones externas e internas, con su efecto, responsable y revisión, y la valoración del cambio climático. La aplicación propone dar la 4.1 por resuelta cuando está completo y al día. El análisis sigue siendo de la organización |
| **4.2 Partes interesadas y sus requisitos** | **No soportado** | Nada | Nada | Registro de partes interesadas, sus requisitos y cuáles se abordan en el sistema de gestión. **Corregido el 31 de diciembre de 2026:** ISO 42001 › Contexto registra las partes interesadas, sus requisitos y si se atienden en el sistema de gestión, con su explicación. La aplicación propone dar la 4.2 por resuelta cuando todos están decididos |
| **4.3 Alcance del sistema de gestión** | **Parcial** | La Declaración de Aplicabilidad tiene un campo «Ámbito / alcance» y la lista de sistemas incluidos en él | **ISO 42001** › Declaración de Aplicabilidad › cabecera; pestaña ISO 42001 de cada sistema | Documento de alcance con límites y aplicabilidad, que tome en cuenta 4.1 y 4.2. En la organización de prueba el campo tiene etiquetas sueltas y figura como «No definido» |
| **4.4 Sistema de gestión de la IA** | **Parcial** | La aplicación en su conjunto da soporte a los procesos del sistema de gestión: inventario, riesgos, impacto, tratamiento, incidentes, comités y evidencias | Toda la aplicación | Descripción del sistema de gestión y de cómo se relacionan sus procesos |

# Capítulo 5 · Liderazgo

| **Requisito** | **Estado** | **Cómo lo soporta** | **Dónde se ve en la aplicación** | **Qué falta** |
|----|----|----|----|----|
| **5.1 Liderazgo y compromiso** | **Parcial** | Comité de revisión por la dirección con quórum y acta. Los planes de tratamiento de nivel 3 y la Declaración de Aplicabilidad los aprueba ese comité. Rol «Directivo» | **Administración** › Organización › Comités; **Administración** › Flujos de aprobación | No se pedía evidencia de que la dirección asegure recursos, comunique la importancia del sistema de gestión o promueva la mejora. **Corregido el 30 de diciembre de 2026:** la revisión por la dirección trata los recursos y la comunicación, además de la mejora, que ya estaba en el orden del día. Su acta se vincula a 5.1 si se trató la comunicación |
| **5.2 Política de IA** | **Solo registro** | Aparece solo como control A.2.2 de la Declaración de Aplicabilidad, con estado y una evidencia adjunta | **ISO 42001** › Declaración de Aplicabilidad › A.2.2 | Gestión de la política como documento: redacción o plantilla, aprobación (no hay política de aprobación para ella entre las 13 configuradas), comunicación a la plantilla y publicación para partes interesadas. No figura en el catálogo de obligaciones. **Corregido en parte el 30 de diciembre de 2026:** ISO 42001 › Documentos tiene la Política de IA con plantilla, aprobación, versiones y PDF, y la 5.2 está en el catálogo. Al aprobarla, el PDF queda vinculado a la 5.2 como evidencia y la aplicación propone darla por resuelta. Siguen faltando la comunicación a la plantilla y la publicación para partes interesadas |
| **5.3 Roles, responsabilidades y autoridades** | **Soportado** | Roles de permisos (responsable del SGAI, CAIO, DPO, responsable del sistema, analistas, directivo, auditor), funciones de gobierno (CISO, legal, riesgos corporativos, responsable del tratamiento, calidad), auditor externo, responsables por sistema y comités con miembros y votos. La pantalla indica que el DPO y el responsable del SGAI no pueden ser la misma persona | **Administración** › Organización › Gobernanza y Comités; **Administración** › Usuarios y roles › Roles y permisos; ficha del sistema › tarjeta **Responsables** | No figura en el catálogo de obligaciones, así que no cuenta en el avance del sistema de gestión |

# Capítulo 6 · Planificación

| **Requisito** | **Estado** | **Cómo lo soporta** | **Dónde se ve en la aplicación** | **Qué falta** |
|----|----|----|----|----|
| **6.1.1 Riesgos y oportunidades. Criterios de riesgo** | **Parcial** | Apetito al riesgo de la organización (conservador, moderado, amplio), zonas FMEA I a IV y niveles de plan de tratamiento, que marcan qué riesgo es aceptable y quién aprueba | **Administración** › Organización › Perfil regulatorio; **Riesgos y tratamiento** › Evaluaciones; plan de tratamiento | Los criterios no se ven documentados como tales. Riesgos y oportunidades del propio sistema de gestión (no de cada sistema de IA). No figura en el catálogo de obligaciones |
| **6.1.2 Evaluación del riesgo de la IA** | **Soportado** | Evaluación FMEA por sistema sobre un catálogo de modos de fallo por categoría, con severidad, zonas, priorización, versiones, segunda revisión y cadenas causales | **Riesgos y tratamiento** › Evaluaciones; ficha › Acciones rápidas › **Eval. riesgos**; **Administración** › Catálogos › Modos de fallo | No figura en el catálogo de obligaciones, así que no cuenta en el avance del sistema de gestión |
| **6.1.3 Tratamiento del riesgo de la IA** | **Soportado** | Plan de tratamiento con decisión por modo de fallo (mitigar, aceptar, transferir, evitar, diferir), controles del catálogo o propios, riesgo residual objetivo, riesgo residual asumido y aprobación según el nivel (responsable del SGAI, comité de riesgos o revisión por la dirección). Declaración de Aplicabilidad con justificación de inclusión o exclusión | **Riesgos y tratamiento** › Planes; **ISO 42001** › Declaración de Aplicabilidad; **Administración** › Flujos de aprobación | Los controles del plan son del catálogo propio (CTL-…). No se veía la comparación con el anexo A que pide 6.1.3 b). **Corregido el 30 de diciembre de 2026:** el plan de tratamiento tiene una pestaña «Anexo A» con la comparación, que se guarda en el historial al enviar el plan a aprobación. No figura en el catálogo de obligaciones |
| **6.1.4 Evaluación del impacto del sistema de IA** | **Soportado** | Expediente AISIA por sistema, ordenado por los epígrafes de la norma. Toma descripción, datos, riesgos y tratamiento de la ficha y de la FMEA, señala los apartados obligatorios que faltan, avisa si la ficha cambió y genera un PDF inmutable que queda como evidencia. Aprobación con consulta al DPO | Ficha › Acciones rápidas › **AISIA**; **ISO 42001** › Sistema de gestión › §6.1.4 | Nada |
| **6.2 Objetivos de la IA** | **Solo registro** | Tarjeta con estado, responsable, fecha límite, notas, «cómo se cumple» y evidencias | **ISO 42001** › Sistema de gestión › §6.2 | Registro de objetivos con indicador, meta, recursos, responsable, plazo y seguimiento |
| **6.3 Planificación de cambios** | **No soportado** | Nada a nivel de sistema de gestión. Los cambios en un sistema de IA sí abren su reevaluación (ver 8.2) | Nada | Registro de cambios del sistema de gestión con su planificación |

# Capítulo 7 · Apoyo

| **Requisito** | **Estado** | **Cómo lo soporta** | **Dónde se ve en la aplicación** | **Qué falta** |
|----|----|----|----|----|
| **7.1 Recursos** | **Solo registro** | Tarjeta con estado, responsable y evidencias. Los recursos de cada sistema están en la ficha técnica (ver A.4) | **ISO 42001** › Sistema de gestión › §7.1 | Identificación de los recursos del propio sistema de gestión (personas, presupuesto, herramientas). **Corregido en parte el 30 de diciembre de 2026:** la revisión por la dirección los trata y su acta se vincula a 7.1; sigue faltando su registro |
| **7.2 Competencia** | **Parcial** | Formación registrada en la ficha de cada miembro (alfabetización del art. 4 del RIA y supervisión de un sistema concreto) y competencia anotada del responsable de supervisión humana | **Administración** › Usuarios y roles › detalle del miembro; ficha › tarjeta **Supervisión documentada**; **ISO 42001** › Sistema de gestión › §7.2 | Competencias necesarias por rol y evaluación de la eficacia de la formación |
| **7.3 Toma de conciencia** | **No soportado** | Nada. La formación de alfabetización puede servir de evidencia parcial | Nada | Constancia de que la plantilla conoce la política y su papel (acuse de lectura, campañas) |
| **7.4 Comunicación** | **No soportado** | Nada. Los «canales de aviso» de Conectores y avisos envían alertas de plazos regulatorios, no comunicaciones del sistema de gestión | Nada | Plan de comunicación interna y externa: qué, cuándo, a quién y cómo |
| **7.5 Información documentada** | **Parcial** | Biblioteca de evidencias con propietario, estado, revisión y aprobación, caducidad, PDF inmutables con huella y vínculo con obligaciones. Historial de versiones en la Declaración de Aplicabilidad y en la ficha de cada sistema. Plazos de conservación declarados, registro de actividad, roles y permisos, MFA y caducidad de sesión | **Evidencias**; **Administración** › Organización › Operaciones › Políticas de retención; **Administración** › Seguridad y auditoría | Control de versiones de los documentos propios del sistema de gestión (política, procedimientos); hoy solo se adjuntan como evidencia. No figura en el catálogo de obligaciones. **Corregido en parte el 30 de diciembre de 2026:** la política de IA tiene control de versiones; faltan los procedimientos y los demás documentos |

# Capítulo 8 · Operación

| **Requisito** | **Estado** | **Cómo lo soporta** | **Dónde se ve en la aplicación** | **Qué falta** |
|----|----|----|----|----|
| **8.1 Planificación y control operacional** | **Soportado** | Recorrido por sistema en siete pasos (registrar, clasificar, obligaciones, evaluar riesgos, tratar, documentar y vigente) con las condiciones de cada uno, tareas con origen trazado en lista, calendario y tablero, y dependencias externas del sistema. Plan de despliegue antes de pasar a producción en los sistemas de alto riesgo | Ficha › **Recorrido del sistema**; **Mi trabajo** › Tareas; **Mi trabajo** › Tareas › Tablero | El control de procesos suministrados externamente se limita a los proveedores de cada sistema (ver A.10.3) |
| **8.2 Evaluaciones del riesgo periódicas** | **Soportado** | Cadencia de revisión del plan (trimestral en el sistema revisado), aviso de revisiones vencidas de los riesgos aceptados o diferidos y tarjeta «Reevaluación necesaria», que abre la tarea «Reevaluar sistema» hasta que se aprueba lo que pide | **Riesgos y tratamiento** › Evaluaciones; **Riesgos y tratamiento** › Planes › Pendientes de revisar; ficha › **Reevaluación necesaria** | No he podido ver qué hechos activan la reevaluación: ningún sistema de prueba tenía una pendiente |
| **8.3 Aplicación del tratamiento del riesgo** | **Soportado** | Acciones del plan sincronizadas con tareas, evidencia de implantación, acciones vencidas, desviación de plazos y mediana de cierre | **Riesgos y tratamiento** › Planes; **Mi trabajo** › Tareas | No figura en el catálogo de obligaciones |
| **8.4 Evaluaciones del impacto periódicas** | **Parcial** | La AISIA avisa cuando la ficha del sistema cambia después de su última edición. Su PDF se guarda como evidencia con caducidad, y el paso «Vigente» exige no tener evidencias caducadas ni reevaluaciones pendientes | Expediente › AISIA; ficha › **Recorrido del sistema** | No he visto una revisión periódica programada de la AISIA (fecha o intervalo). No figura en el catálogo de obligaciones |

# Capítulo 9 · Evaluación del desempeño

| **Requisito** | **Estado** | **Cómo lo soporta** | **Dónde se ve en la aplicación** | **Qué falta** |
|----|----|----|----|----|
| **9.1 Seguimiento, medición, análisis y evaluación** | **Parcial** | Indicadores de Inicio (cumplimiento, gaps, evidencias, planes, FMEA), análisis de gaps con instantáneas y tarjeta de la cláusula con estado y evidencias | **Inicio**; **Riesgos y tratamiento** › Gaps; **ISO 42001** › Sistema de gestión › §9.1 | Definir qué se mide, con qué método, cuándo y quién lo analiza, con metas |
| **9.2 Auditoría interna** | **Solo registro** | Tarjeta con estado, responsable y evidencias. Campo «Próxima auditoría» en la ficha técnica y datos del auditor externo | **ISO 42001** › Sistema de gestión › §9.2; **Administración** › Organización › Gobernanza | Programa de auditoría, plan, hallazgos e informe. Además, la tarjeta pedía como evidencia un «Acta de revisión por dirección», que corresponde a 9.3. **Corregido el 30 de diciembre de 2026:** pide el programa y el informe de auditoría interna |
| **9.3 Revisión por la dirección** | **Soportado** | Comité de revisión por la dirección. Al convocarlo, el orden del día se rellena con acciones de revisiones anteriores, sistemas, incidentes, requerimientos, estado de cláusulas y controles, alfabetización y auditoría interna. Asistentes, quórum, acuerdos y acta como evidencia. Tarea automática si no consta ninguna revisión | **Administración** › Organización › Comités › Revisión por la Dirección › sesión; **Mi trabajo** › Tareas | El orden del día no recoge los cambios del contexto ni de las partes interesadas (9.3.2 b y c), porque la aplicación no gestiona 4.1 ni 4.2. **Corregido el 31 de diciembre de 2026:** los dos puntos muestran lo añadido, modificado y cerrado en el contexto y las partes interesadas desde la revisión anterior |

# Capítulo 10 · Mejora

| **Requisito** | **Estado** | **Cómo lo soporta** | **Dónde se ve en la aplicación** | **Qué falta** |
|----|----|----|----|----|
| **10.1 Mejora continua** | **Parcial** | Los acuerdos de comité y de la revisión por la dirección generan tareas | **Administración** › Organización › Comités › acuerdos; **Mi trabajo** › Tareas (origen «Acuerdo de comité») | Registro de oportunidades de mejora. No figura en el catálogo de obligaciones |
| **10.2 No conformidad y acción correctiva** | **Parcial** | Los incidentes tienen causa raíz, impacto y acciones correctivas que se crean como tareas. Tarjeta de la cláusula con estado y evidencias | **Operación** › Incidentes › detalle; **ISO 42001** › Sistema de gestión › §10.2 | Registro de no conformidades del sistema de gestión (por ejemplo, hallazgos de auditoría), búsqueda de no conformidades similares y verificación de la eficacia de la acción |

# Anexo A · Controles

Todos los controles tienen en la Declaración de Aplicabilidad aplicabilidad, justificación (con sugerencia por IA), estado (no iniciado, planificado, en progreso, implantado, externalizado), propietario, una evidencia asociada, observaciones y sistemas en el alcance. La tabla indica qué hay además de ese registro.

| **Control** | **Estado** | **Cómo lo soporta** | **Dónde se ve en la aplicación** | **Qué falta** |
|----|----|----|----|----|
| **A.2.2 Política de IA** | **Solo registro** | Registro en la Declaración de Aplicabilidad | **ISO 42001** › Declaración de Aplicabilidad | Ver 5.2. **Corregido en parte el 30 de diciembre de 2026:** con la política aprobada, la aplicación propone el control como implantado, con el PDF como evidencia |
| **A.2.3 Alineamiento con otras políticas** | **Solo registro** | Registro en la Declaración de Aplicabilidad | **ISO 42001** › Declaración de Aplicabilidad | Relación de la política de IA con las de seguridad, privacidad o calidad. **Corregido en parte el 30 de diciembre de 2026:** la plantilla de la política tiene un apartado obligatorio para describirla y, con la política aprobada, la aplicación propone el control como implantado; no hay registro de las otras políticas |
| **A.2.4 Revisión de la política de IA** | **Solo registro** | Registro en la Declaración de Aplicabilidad | **ISO 42001** › Declaración de Aplicabilidad | Fecha de revisión de la política y aviso al vencer. **Corregido en parte el 30 de diciembre de 2026:** la lista de documentos muestra la próxima revisión, a los 12 meses, y la marca si ha vencido. Quien envió la política a aprobación recibe un aviso 30 y 7 días antes. Desde la segunda versión aprobada, la aplicación propone el control como implantado |
| **A.3.2 Roles y responsabilidades** | **Soportado** | Ver 5.3 | **Administración** › Organización › Gobernanza; ficha › **Responsables** | Nada |
| **A.3.3 Notificación de inquietudes** | **Solo registro** | Registro en la Declaración de Aplicabilidad. «Dar parte» de incidentes solo está al alcance de usuarios de la aplicación | **ISO 42001** › Declaración de Aplicabilidad | Canal para que cualquier persona plantee inquietudes sobre la IA, con confidencialidad y seguimiento |
| **A.4.2 Documentación de los recursos** | **Parcial** | Ficha técnica por dominios (resumen, datos y privacidad, tecnología, gobierno y controles) y dependencias externas | Ficha › **Ficha técnica**; tarjeta **Dependencias externas** | Vista de recursos por etapa del ciclo de vida |
| **A.4.3 Recursos de datos** | **Parcial** | Datos personales, categorías, bases jurídicas, volumen, retención, fuentes y si hay documentación de los datos de entrenamiento | Ficha técnica › **Datos y privacidad** | Procedencia, calidad y preparación (ver A.7) |
| **A.4.4 Recursos de herramientas** | **Parcial** | Tipo de sistema, modelo base, modelo externo u OSS, frameworks, uso de herramientas externas, integración MLOps | Ficha técnica › **Tecnología** | Herramientas de desarrollo y evaluación |
| **A.4.5 Recursos del sistema y de computación** | **Parcial** | Entornos activos y stack | Ficha técnica › **Tecnología**; tarjeta **Dependencias externas** | Capacidad de cómputo, alojamiento y dependencias de infraestructura |
| **A.4.6 Recursos humanos** | **Parcial** | Responsable del sistema, equipo, responsable técnico, sponsor y formación de las personas | Ficha técnica › **Gobierno y controles**; **Administración** › Usuarios y roles | Perfiles y competencias necesarios por sistema |
| **A.5.2 Proceso de evaluación del impacto** | **Soportado** | Expediente AISIA con plantilla, apartados obligatorios, envío a revisión y aprobación con consulta al DPO | Ficha › Acciones rápidas › **AISIA** | Nada |
| **A.5.3 Documentación de las evaluaciones de impacto** | **Soportado** | PDF inmutable con huella que se guarda como evidencia con caducidad | Expediente AISIA › Entregables | Nada |
| **A.5.4 Impacto en personas o grupos** | **Soportado** | Apartado S5 de la AISIA: derechos afectados, gravedad y probabilidad, salvaguardas | Expediente AISIA › S5 | Nada |
| **A.5.5 Impactos sociales** | **Soportado** | Apartado S6 de la AISIA: impacto social y riesgo de sesgo, conclusión | Expediente AISIA › S6 | Nada |
| **A.6.1.2 Objetivos para el desarrollo responsable** | **Solo registro** | Registro en la Declaración de Aplicabilidad | **ISO 42001** › Declaración de Aplicabilidad | Objetivos de desarrollo responsable por sistema |
| **A.6.1.3 Procesos de diseño y desarrollo responsable** | **Solo registro** | Registro en la Declaración de Aplicabilidad | **ISO 42001** › Declaración de Aplicabilidad | Procedimiento de desarrollo (fases, revisiones, criterios de paso) |
| **A.6.2.2 Requisitos y especificación** | **Parcial** | Uso previsto, usos prohibidos, tipo de salida, escala de uso y usuarios objetivo en la ficha | Ficha técnica › **Resumen ejecutivo** | Requisitos funcionales y de rendimiento. Además, Ajustes › Seguridad asociaba el MFA a A.6.2.2, que no trata del control de acceso. **Corregido el 30 de diciembre de 2026:** cita 7.5.3 |
| **A.6.2.3 Documentación del diseño y desarrollo** | **Parcial** | Expediente del Anexo IV del RIA, con los apartados IV.2.a (métodos y fases de desarrollo) y IV.2.b (especificaciones de diseño) rellenados a partir de la ficha. Solo es obligatorio en sistemas de alto riesgo; en los demás figura como «no aplica» | Ficha › Acciones rápidas › **Anexo IV** | Documentación de diseño para sistemas propios que no son de alto riesgo |
| **A.6.2.4 Verificación y validación** | **Parcial** | Apartado IV.2.g del Anexo IV (procedimientos de validación y prueba), que toma de la ficha si se hizo evaluación de riesgos, si hubo pruebas adversarias y si hay registro de eventos. Solo es obligatorio en sistemas de alto riesgo | Ficha › Acciones rápidas › **Anexo IV** › IV.2.g | Pruebas, métricas y criterios de aceptación para los sistemas que no son de alto riesgo. Los módulos «Deriva y equidad» y «Telemetría y evaluación» están en construcción o en prueba |
| **A.6.2.5 Despliegue** | **Parcial** | Plan de despliegue con 8 comprobaciones antes de pasar a producción: instrucciones de uso, declaración UE de conformidad, supervisión humana, registro UE del proveedor, datos de entrada, vigilancia del funcionamiento, información a los trabajadores y a las personas afectadas. Solo aparece en sistemas de alto riesgo en los que la organización es responsable del despliegue. Pasar a producción sin completarlo no se bloquea: queda anotado en el historial del sistema | Ficha › **Plan de despliegue**; pestaña **Historial** | Plan de despliegue para los sistemas que no son de alto riesgo y para los que la organización desarrolla. La aplicación llamaba al control «Implementación del sistema de IA»; el término de la norma es «despliegue». **Corregido el 30 de diciembre de 2026:** se llama «Despliegue del sistema de IA» |
| **A.6.2.6 Operación y seguimiento** | **Soportado** | Vigilancia del funcionamiento con indicadores (tasa de error, deriva, discordancia de la supervisión humana, uso fuera de finalidad, quejas, errores y volumen de llamadas), frecuencia de revisión y responsable. Supervisión humana con decisiones registradas, suspensión del uso y telemetría de llamadas a modelos | Ficha › **Datos de entrada y vigilancia**; **Operación** › Supervisión humana; **Operación** › Uso y coste; ficha › **Uso del sistema** | En los sistemas que no son de alto riesgo la vigilancia es opcional |
| **A.6.2.7 Documentación técnica** | **Parcial** | Expediente del Anexo IV con sus apartados, los que faltan y PDF inmutable, obligatorio solo cuando la organización es proveedora de un sistema de alto riesgo. Cuando es responsable del despliegue, la misma pantalla pide la documentación que entrega el proveedor (instrucciones de uso, declaración UE de conformidad, registro UE, documentación técnica), que se guarda como evidencia y pasa por revisión | Ficha › Acciones rápidas › **Anexo IV**; expediente › **Ficha para el registro UE** › Documentos aportados | Documentación técnica de sistemas propios que no son de alto riesgo |
| **A.6.2.8 Registros de eventos** | **Parcial** | La ficha recoge si el sistema tiene registro de eventos. En sistemas de alto riesgo aparece además la tarjeta «Registro de logs» del art. 26.6 del RIA: quién controla los registros, dónde se guardan, meses de conservación, evidencia y última verificación. La da por completa con al menos 6 meses de conservación, evidencia válida y verificación en los últimos 12 meses | Ficha técnica; ficha › tarjeta **Registro de logs** (solo alto riesgo) | Registro de eventos para los sistemas que no son de alto riesgo |
| **A.7.2 Datos para desarrollo y mejora** | **Parcial** | Fuentes de datos y si hay documentación de los datos de entrenamiento. Apartado IV.2.d del Anexo IV (requisitos de datos) en sistemas de alto riesgo | Ficha técnica › **Datos y privacidad**; Anexo IV › IV.2.d | Proceso de gestión de datos de entrenamiento, validación y prueba |
| **A.7.3 Adquisición de datos** | **Parcial** | Fuentes, transferencias internacionales y bases jurídicas | Ficha técnica › **Datos y privacidad** | Detalle de cómo y de quién se obtienen los datos, y con qué derechos de uso |
| **A.7.4 Calidad de los datos** | **Parcial** | Datos de entrada (art. 26.4 del RIA): qué espera el sistema, fuentes, controles de calidad y representatividad, quién los controla y cada cuántos meses se verifican. Obligatorio en alto riesgo y opcional en el resto | Ficha › **Datos de entrada y vigilancia** | Requisitos y medición de calidad de los datos de entrenamiento de sistemas propios |
| **A.7.5 Procedencia de los datos** | **Solo registro** | Registro en la Declaración de Aplicabilidad. El módulo «Linaje de datos y modelos» está en construcción | **Administración** › Organización › Módulos | Trazabilidad del origen y las transformaciones de los datos |
| **A.7.6 Preparación de los datos** | **Solo registro** | Registro en la Declaración de Aplicabilidad | **ISO 42001** › Declaración de Aplicabilidad | Criterios y métodos de preparación de datos |
| **A.8.2 Documentación e información para usuarios** | **Parcial** | Instrucciones de uso del proveedor adjuntables como evidencia, obligaciones de información del RIA en el catálogo (arts. 13 y 50.1 a 50.4) y ficha del modelo del Anexo XII para proveedores de modelos de uso general | Expediente › **Ficha para el registro UE** › Documentos aportados; ficha › pestaña **Obligaciones AI Act**; expediente › **Ficha del modelo** | Información para usuarios de sistemas propios que no son de alto riesgo |
| **A.8.3 Notificación externa** | **Solo registro** | Registro en la Declaración de Aplicabilidad. El alta del sistema pregunta si existe un mecanismo de reclamación para las personas afectadas y la vigilancia del funcionamiento admite un indicador de quejas, pero la aplicación no ofrece un canal para recibirlas. Los requerimientos de la autoridad son entrantes, no un canal abierto | **ISO 42001** › Declaración de Aplicabilidad | Canal para que usuarios o afectados externos comuniquen efectos adversos |
| **A.8.4 Comunicación de incidentes** | **Soportado** | Registro de incidentes con clasificación del art. 3.49 del RIA, plazo del art. 73 contado desde que se tiene conocimiento, rol de la organización, suspensión del uso con sus avisos al proveedor o distribuidor y a la autoridad, y canales de aviso para los plazos | **Operación** › Incidentes; **Administración** › Conectores y avisos › Canales de aviso | Nada |
| **A.8.5 Información para las partes interesadas** | **Parcial** | Documentos exportables en PDF (AISIA, Anexo IV, ficha del modelo, Declaración de Aplicabilidad) | Expedientes; **ISO 42001** › Declaración de Aplicabilidad › Exportar PDF | Plan de qué se informa a cada parte interesada y cuándo |
| **A.9.2 Procesos para el uso responsable** | **Parcial** | Cuestionario preliminar antes del alta, clasificación, supervisión humana y suspensión del uso | **Sistemas de IA** › Empezar con un cuestionario; ficha del sistema | Procedimiento de uso responsable documentado como tal |
| **A.9.3 Objetivos para el uso responsable** | **Solo registro** | Registro en la Declaración de Aplicabilidad | **ISO 42001** › Declaración de Aplicabilidad | Objetivos de uso responsable y su seguimiento |
| **A.9.4 Uso previsto** | **Soportado** | Uso previsto y usos prohibidos en la ficha, obligación de uso conforme a las instrucciones (art. 26.1 del RIA), supervisión humana y suspensión | Ficha técnica › **Resumen ejecutivo**; pestaña **Obligaciones AI Act** | Nada |
| **A.10.2 Asignación de responsabilidades** | **Parcial** | Papel de la organización frente a cada sistema (puede tener varios) y preguntas del art. 25 del RIA (marca propia, modificación sustancial, cambio de finalidad) que la convierten en proveedora | Ficha › cabecera y **Obligaciones AI Act** | Reparto de responsabilidades con socios, proveedores y clientes (por ejemplo, en contrato) |
| **A.10.3 Proveedores** | **Parcial** | Clasificación que declara el proveedor junto a la nuestra, documentos del proveedor adjuntos como evidencia (instrucciones de uso, declaración UE de conformidad, registro UE, documentación técnica) y dependencias externas | Ficha › **Clasificación del proveedor** y **Dependencias externas**; expediente › **Ficha para el registro UE** › Documentos aportados | Proceso de selección, evaluación y seguimiento de proveedores. No hay registro de proveedores |
| **A.10.4 Clientes** | **Solo registro** | Registro en la Declaración de Aplicabilidad | **ISO 42001** › Declaración de Aplicabilidad | Requisitos y expectativas de los clientes cuando la organización provee sistemas de IA |

# Otros hallazgos para el equipo de producto

- El catálogo de obligaciones ISO 42001 tiene 10 cláusulas. Faltan 4.1 a 4.4, 5.1 a 5.3, 6.1.1 a 6.1.3, 6.3, 7.3 a 7.5, 8.3, 8.4 y 10.1, así que la pantalla Sistema de gestión mide el avance sobre una parte de la norma. **Corregido el 30 de diciembre de 2026:** mide el avance sobre las 27 cláusulas.
- La tarjeta de 9.2 (auditoría interna) pide como tipo de evidencia un «Acta de revisión por dirección». Debería pedir el programa y el informe de auditoría. **Corregido el 30 de diciembre de 2026:** ya los pide. También la 6.2 pedía la política de IA y ahora pide los objetivos de IA.
- Ajustes › Seguridad recomienda el MFA «para cumplir ISO 42001 A.6.2.2». A.6.2.2 trata de requisitos y especificación del sistema. El control de acceso a la información encaja mejor en 7.5.3. **Corregido el 30 de diciembre de 2026:** cita 7.5.3.
- Varios nombres de controles no siguen la UNE-ISO/IEC 42001:2025: «Reporte de preocupaciones» (A.3.3, en la norma «Notificación de inquietudes»), «Informe externo» (A.8.3, «Notificación externa»), «Implementación del sistema de IA» (A.6.2.5, «Despliegue»), «Registro de eventos» (A.6.2.8, «Grabación de los registros de eventos») y «Alineación con otras políticas» (A.2.3, «Alineamiento»). **Corregido el 30 de diciembre de 2026:** los cinco usan el término de la norma. Falta contrastar con la UNE los títulos completos de A.2.3, A.6.2.5 y A.6.2.8.
- Un sistema de alto riesgo puede pasar a producción con el plan de despliegue sin completar (0 de 8 en la prueba). La aplicación no lo impide ni pide confirmación: solo lo anota en el historial.
- En el alta, la casilla del mecanismo de reclamación para personas afectadas se justifica con el art. 13 del RIA, que trata de la información que el proveedor da al responsable del despliegue. **\[VERIFICAR\]** qué artículo quiere citar (por ejemplo, el 86 sobre explicación de decisiones). **Corregido el 30 de diciembre de 2026:** se presenta como recomendación, sin citar ningún artículo. Sigue pendiente decidir cuál citar.
- En el sistema de prueba, marcado con origen «Proveedor externo», la tarjeta de dependencias externas dice «Sin proveedor externo». **Corregido el 30 de diciembre de 2026:** si falta el nombre, dice «Proveedor sin indicar» y enlaza a la edición.
- Algunos textos de la aplicación siguen diciendo «Fluxion» (registro, Observabilidad, conectores, nota de la AISIA).

# Alcance de esta revisión

- Revisión del 19 de noviembre de 2026 en la aplicación publicada, con la organización de prueba que había cargada (4 sistemas de ciberseguridad, ninguno de alto riesgo). No se ha cambiado nada de lo que ya existía.
- Se han abierto el dashboard, inventario, ficha del sistema (pestañas, ficha técnica, ISO 42001), AISIA, plan de tratamiento, Declaración de Aplicabilidad, Sistema de gestión, evidencias, análisis de gaps, evaluaciones, incidentes, supervisión humana, aprobaciones, observabilidad, tareas, organización, usuarios, ajustes, catálogo de obligaciones y la sesión de revisión por la dirección.
- También se han abierto el Anexo IV, la ficha del modelo, la FRIA, la ficha para el registro UE, el plan de vigilancia poscomercialización, la pantalla de datos de entrada y vigilancia, el kanban y el catálogo de obligaciones del RIA. Ninguna afirmación de esta página se apoya en la revisión del 28 de octubre.
- Ninguno de los cuatro sistemas cargados era de alto riesgo. Para ver el plan de despliegue, el registro de logs y los expedientes de alto riesgo se dio de alta el sistema ficticio «PRUEBA RSM - Filtro de currículos (alto riesgo)» (Anexo III, punto 4.a, con la organización como responsable del despliegue) y se pasó a producción. Terminada la revisión se dejó en estado «Retirado»; sigue en el inventario de la organización de prueba.
- Requisitos de la norma contrastados con la UNE-ISO/IEC 42001:2025 de la carpeta Conocimientos/ISOS, solo numeración y tema; el texto de la norma no se reproduce.
