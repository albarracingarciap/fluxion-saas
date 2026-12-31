---
id: GEN-GLOSARIO
titulo: Glosario
tipo: glosario
modulo: transversal
audiencia: comercial, tecnica
version: 0.1
fuente:
  - docs/_inventario.md
  - supabase/migrations/00000000000001_schema.sql
  - supabase/migrations/00000000000005_seed_compliance.sql
  - supabase/migrations/20260818170000_incidents_core.sql
  - supabase/migrations/20260911090000_rol_cadena_de_valor.sql
  - apps/web/lib/fmea/domain.ts
  - apps/web/lib/fmea/families.ts
  - apps/web/lib/failure-modes/activation-engine.ts
  - apps/web/lib/fmea/treatment-plan.ts
  - apps/web/lib/gaps/data.ts
  - apps/web/lib/types/auth.ts
  - apps/web/lib/auth/role-labels.ts
  - apps/web/lib/governance/functions.ts
  - apps/web/lib/governance/oversight.ts
  - supabase/migrations/20261028090000_supervision_humana_documentada.sql
  - supabase/migrations/20261028100000_uso_suspendido_avisos.sql
  - supabase/migrations/20261028110000_registro_logs_sistema.sql
  - supabase/migrations/20261028120000_requerimientos_autoridad.sql
  - supabase/migrations/20261028140000_reevaluacion_disparadores.sql
  - apps/web/lib/evaluation-status/reevaluation.ts
  - supabase/migrations/20261028150000_biometria_remota_diferido.sql
  - supabase/migrations/20261028160000_expediente_plan_vigilancia_poscomercializacion.sql
  - supabase/migrations/20261028170000_cese_uso_clasificacion_proveedor.sql
  - supabase/migrations/20261028190000_sgai_obligaciones_organizacion.sql
  - apps/web/lib/iso/management-system.ts
  - apps/web/lib/documents/org-documents.ts
  - supabase/migrations/20261230110000_documentos_organizacion.sql
  - apps/web/lib/documents/org-policy.ts
  - supabase/migrations/20261230120000_evidencias_sustituidas.sql
  - apps/web/lib/iso/context.ts
  - supabase/migrations/20261231090000_contexto_partes_interesadas.sql
  - apps/web/lib/documents/org-scope.ts
  - supabase/migrations/20261231100000_documento_alcance.sql
  - supabase/migrations/20261028200000_comites_sesiones_acta.sql
  - apps/web/lib/governance/committee-sessions.ts
  - apps/web/lib/iso/management-review.ts
  - supabase/migrations/20261028220000_datos_entrada_vigilancia.sql
  - apps/web/lib/governance/operation.ts
  - apps/web/lib/hitl/review-mode.ts
  - apps/web/lib/hitl/report-server.ts
  - apps/web/lib/hitl/csv.ts
  - supabase/migrations/20261020090000_roles_multiples.sql
  - supabase/migrations/20261020130000_gobierno_designaciones_comites.sql
  - supabase/migrations/20261019090000_plan_control_libre.sql
  - docs/producto/plan-resolucion-gaps.md
  - docs/producto/cuestionario-preliminar-reglas.md
  - apps/web/lib/preliminary-questionnaire/to-aiact.ts
  - apps/web/lib/preliminary-questionnaire/to-wizard.ts
  - supabase/migrations/20261022100000_cuestionario_clasificacion.sql
  - supabase/migrations/20261022110000_cuestionario_vinculo.sql
  - supabase/migrations/20261026090000_ai_act_gpai_catalogo.sql
  - apps/web/lib/auth/platform.ts
  - apps/web/lib/modules/registry.ts
  - apps/web/app/(app)/inventario/[id]/fmea/[evaluationId]/evaluar/fmea-evaluation-client.tsx
  - apps/web/lib/evaluation-status/stages.ts
  - apps/web/lib/iso/journey.ts
  - apps/web/lib/navigation/areas.ts
  - apps/web/lib/treatment-plans/data.ts
  - supabase/migrations/20261020150100_aprobaciones_politicas_defecto.sql
---

# Glosario

Terminología oficial de CompaaS IA. Toda la documentación usa estos términos y evita los sinónimos marcados como «No usar».

Cada entrada tiene cinco campos:
- **Definición:** qué significa en CompaaS IA.
- **No usar:** sinónimos desaconsejados.
- **En el código:** entidad, tabla o valor donde se refleja. Solo para documentos funcionales y técnicos; en los de negocio no se cita.
- **Normativa:** referencia al AI Act (Reglamento (UE) 2024/1689) o a ISO/IEC 42001:2023, cuando la relación es directa.
- **TODO:** solo cuando hay algo que confirmar.

Los artículos del AI Act se citan según su texto oficial en español. Las cláusulas de ISO/IEC 42001 se citan por número.

---

## 1. Sistema de IA e inventario

### Sistema de IA
- **Definición:** sistema basado en máquinas que la organización desarrolla, adquiere o usa y que, a partir de datos de entrada, genera predicciones, contenidos, recomendaciones o decisiones. Es el objeto central de CompaaS IA: todo lo demás (clasificación, obligaciones, riesgos, evidencias) se refiere a un sistema de IA.
- **No usar:** «modelo» (un sistema puede contener varios modelos), «aplicación IA», «caso de uso», «activo IA».
- **En el código:** `fluxion.ai_systems`.
- **Normativa:** AI Act, Art. 3.1 (definición de sistema de IA).

### Inventario de sistemas de IA
- **Definición:** registro centralizado de todos los sistemas de IA de la organización, con sus datos técnicos, de uso y de gobierno.
- **No usar:** «registro de modelos», «catálogo de IA», «portfolio».
- **En el código:** vista `/inventario`; tabla `fluxion.ai_systems`.
- **Normativa:** ISO/IEC 42001 no exige un inventario con ese nombre, pero es la base del contexto (§4) y de la evaluación de riesgos (§6.1.2).
- > TODO: confirmar si se quiere citar una cláusula concreta de ISO/IEC 42001 para el inventario.

### Código del sistema
- **Definición:** identificador legible que la organización asigna a cada sistema de IA y que aparece en informes y listados.
- **No usar:** «ID interno», «referencia del sistema».
- **En el código:** `ai_systems.internal_id` (único por organización). También existe `ai_systems.code`.
- > TODO: confirmar cuál de los dos campos ve el usuario como «Código del sistema».

### Ficha del sistema
- **Definición:** vista de detalle de un sistema de IA. Reúne sus datos, su clasificación, sus obligaciones, sus modos de fallo, sus evidencias, su plan de tratamiento y su historial.
- **No usar:** «detalle del sistema», «perfil del sistema».
- **En el código:** vista `/inventario/[id]`.

### Historial del sistema
- **Definición:** registro cronológico de los eventos de un sistema de IA: alta, cambios, reclasificaciones, señales recibidas.
- **No usar:** «log», «auditoría del sistema».
- **En el código:** `fluxion.ai_system_history`.

### Recorrido del sistema
- **Definición:** los siete pasos que sigue un sistema de IA, con lo que le es exigible según su clasificación AI Act y el rol de la organización (DP-02). El paso actual es el primero sin completar, y se muestra como «Paso 4 de 7 · Evaluar riesgos». Se ve en la ficha del sistema, en Inicio, en la lista de sistemas y en Evaluaciones.
- **Reglas:** los documentos se pueden adelantar, pero el paso actual no salta. Si aparece algo nuevo, como una reclasificación u obligaciones por aceptar, el sistema vuelve a ese paso y conserva lo hecho. Lo vencido no hace retroceder: se avisa en cualquier paso. Un sistema fuera del ámbito del AI Act, o que no es un sistema de IA, termina en Clasificar. Una práctica prohibida no tiene pasos: muestra **Retirar o rediseñar**. Un sistema retirado tampoco los tiene. La [Declaración de Aplicabilidad](#declaración-de-aplicabilidad-iso-42001) es un requisito de la organización y no cuenta para el sistema.
- **No usar:** «etapa de evaluación» ni las etapas anteriores «Sin clasificar», «Clasificado», «Evaluado» y «Tratado» (sustituidas por los siete pasos, reglas validadas el 2026-12-29); «sistema totalmente evaluado» como sí o no; «estado de cumplimiento».
- **En el código:** `lib/evaluation-status/stages.ts` (`systemStage`, `STEPS`, `StepKey`); se calcula, no se guarda.

| Paso | Valor | Se completa cuando |
|---|---|---|
| 1. Registrar | `registrar` | El sistema está en el inventario |
| 2. Clasificar | `clasificar` | La clasificación AI Act está confirmada y no hay reclasificaciones pendientes |
| 3. Obligaciones | `obligaciones` | Todas las obligaciones sugeridas están aceptadas o excluidas con justificación |
| 4. Evaluar riesgos | `evaluar` | La evaluación de riesgos está aprobada, en el mismo acto que su plan |
| 5. Tratar | `tratar` | El plan está aprobado, sus mitigaciones cerradas con evidencia y ningún modo de severidad 9 o más queda sin acción |
| 6. Documentar | `documentar` | La AISIA y los documentos exigibles están aprobados, las obligaciones resueltas y, en alto riesgo, la supervisión humana designada |
| 7. Vigente | `vigente` | No hay evidencias caducadas, revisiones, verificaciones ni plazos del plan vencidos, ni [reevaluaciones](#disparador-de-reevaluación) pendientes. Si algo falla, el paso se llama **No vigente** |

### Descubrimiento de inventario
- **Definición:** módulo que detecta sistemas de IA en fuentes externas y los propone para incorporarlos al inventario. Tiene dos fuentes: Conector MLflow y Detección de IA no declarada.
- **No usar:** «conectores» (como nombre del módulo), «discovery».
- **En el código:** módulos `connector-mlflow` y `shadow-ai`; tabla `fluxion.discovered_assets`.

### Sistema detectado pendiente de alta
- **Definición:** sistema de IA que una fuente de descubrimiento ha encontrado y que todavía no está en el inventario. La organización decide si lo vincula a un sistema existente, lo da de alta o lo ignora.
- **No usar:** «descubrimiento», «activo descubierto», «asset».
- **En el código:** `fluxion.discovered_assets`, con `status` ∈ `pending`, `linked`, `ignored`.

### Conector MLflow
- **Definición:** fuente de Descubrimiento de inventario que lee el registro de modelos de MLflow de la organización y publica en CompaaS IA los modelos registrados y sus promociones.
- **No usar:** «Conector MLOps».
- **En el código:** `services/connector-mlflow`; tipo de conexión `mlflow` en `fluxion.connector_connections`.

### Detección de IA no declarada
- **Definición:** fuente de Descubrimiento de inventario que analiza los repositorios de código de la organización (GitHub, GitLab) para encontrar usos de IA que no figuran en el inventario: librerías, llamadas a proveedores, ficheros de modelo y credenciales. No guarda código ni valores de secretos.
- **No usar:** «Shadow AI» (salvo entre paréntesis la primera vez), «IA en la sombra».
- **En el código:** `services/connector-shadow-ai`; `fluxion.shadow_ai_findings`.

### Hallazgo de IA no declarada
- **Definición:** cada evidencia concreta de uso de IA encontrada en un repositorio. Tipos: librería, endpoint, credencial o fichero de modelo.
- **No usar:** «finding», «alerta de shadow AI».
- **En el código:** `fluxion.shadow_ai_findings.finding_type` ∈ `library`, `endpoint`, `credential`, `model_file`.

---

## 2. Marco normativo y clasificación

### AI Act
- **Definición:** Reglamento (UE) 2024/1689 de inteligencia artificial. Es el marco principal de la clasificación y de las obligaciones de CompaaS IA.
- **No usar:** «Ley de IA» a secas, «RIA».
- > TODO: confirmar si se prefiere «Reglamento de IA» como nombre en español en los documentos de negocio.

### ISO/IEC 42001
- **Definición:** norma internacional de sistemas de gestión de la inteligencia artificial. CompaaS IA la usa para la Declaración de Aplicabilidad, la evaluación de impacto y el enfoque de gestión de riesgos.
- **No usar:** «ISO 42001» sin «IEC» en documentos formales (en la interfaz se admite la forma corta), «la ISO de IA».

### SGAI (Sistema de gestión de la IA)
- **Definición:** conjunto de políticas, procesos y responsabilidades con que la organización gobierna sus sistemas de IA. CompaaS IA es la herramienta que lo soporta.
- **No usar:** «AIMS» (salvo entre paréntesis), «sistema de gestión IA» sin artículo.
- **En el código:** rol `sgai_manager`; Asistente SGAI; vista **ISO 42001 › Sistema de gestión** (`/plantillas/sgai-iso42001`), donde se siguen sus [cláusulas](#cláusula-del-sistema-de-gestión).
- **Normativa:** ISO/IEC 42001, §4.4.

### Cláusula del sistema de gestión
- **Definición:** obligación de ISO/IEC 42001 que se cumple a nivel de organización, no de cada sistema. Son las 27 de los capítulos 4 a 10 de la norma: contexto (§4.1 a §4.4), liderazgo (§5.1 a §5.3), planificación (§6.1.1 a §6.1.4, §6.2 y §6.3), apoyo (§7.1 a §7.5), operación (§8.1 a §8.4), evaluación del desempeño (§9.1 a §9.3) y mejora (§10.1 y §10.2). Cada una tiene estado (**Pendiente**, **En curso** o **Resuelta**), responsable, fecha límite y evidencias; para resolverla hay que explicar cómo se cumple. No se excluye, porque es un requisito de la norma. CompaaS IA propone resolverla cuando los datos de la aplicación lo acreditan (por ejemplo, §8.2 con la evaluación de riesgos aprobada en todos los sistemas del alcance de la [Declaración de Aplicabilidad](#declaración-de-aplicabilidad-iso-42001)) o cuando tiene evidencias válidas de los tipos que pide el catálogo. Se ven todas juntas, por capítulos, en **ISO 42001 › Sistema de gestión**, y cada una se completa en un paso del [recorrido de ISO 42001](#recorrido-de-iso-42001).
- **No usar:** «control» (reservado para los del Anexo A), «obligación ISO» a secas.
- **En el código:** catálogo `compliance.obligations` (once de ellas, códigos `ISO42001-5.2`…`ISO42001-10.2`) y, para las 16 que no están en el catálogo, `lib/iso/management-system.ts` (`SGAI_CLAUSES`); por organización, `fluxion.organization_obligations` con `status` ∈ `pending`, `in_progress`, `resolved`, y `organization_obligation_evidences`.
- **Normativa:** ISO/IEC 42001, cláusulas 4 a 10.

### Cuestión externa o interna
- **Definición:** circunstancia del entorno (externa) o de la propia organización (interna) que afecta al [SGAI](#sgai-sistema-de-gestión-de-la-ia), como la regulación, la tecnología o los recursos. Lleva su efecto, un responsable opcional y la fecha de su próxima revisión, 12 meses por defecto. La norma pide valorar además si el **cambio climático** es pertinente, con su justificación. Cuando deja de aplicar se cierra con un motivo; no se borra. Se registran en **ISO 42001 › Contexto**, y sus cambios se tratan en la [revisión por la dirección](#revisión-por-la-dirección).
- **No usar:** «riesgo» (reservado al análisis de modos de fallo), «incidencia».
- **En el código:** `fluxion.organization_context_issues` (`kind` ∈ `external`, `internal`), `organization_climate_assessments`; `lib/iso/context.ts`.
- **Normativa:** ISO/IEC 42001, §4.1.

### Parte interesada
- **Definición:** persona, grupo u organización con interés en cómo la organización usa la IA: clientes, personas afectadas, autoridades, proveedores, personal o dirección. Cada una tiene uno o varios **requisitos** (lo que necesita o espera), con su origen y la decisión de si se atienden en el [SGAI](#sgai-sistema-de-gestión-de-la-ia), siempre explicada. Se registran en **ISO 42001 › Contexto** y se cierran con un motivo, sin borrarse.
- **No usar:** «stakeholder», «grupo de interés».
- **En el código:** `fluxion.organization_interested_parties` y `organization_interested_party_requirements` (`addressed` nulo: sin decidir).
- **Normativa:** ISO/IEC 42001, §4.2.

### Recorrido de ISO 42001
- **Definición:** los seis pasos con que la organización construye su [SGAI](#sgai-sistema-de-gestión-de-la-ia). Es de la organización, no de un sistema. El paso actual es el primero sin completar y los demás se pueden adelantar. Lo vencido se avisa en cualquier paso, sin hacer retroceder. Recoge las 27 [cláusulas](#cláusula-del-sistema-de-gestión) y la [Declaración de Aplicabilidad](#declaración-de-aplicabilidad-iso-42001).
- **No usar:** «certificación», «nivel de madurez» (completar el recorrido no certifica a la organización).
- **En el código:** `lib/iso/journey.ts` (`isoJourney`, `ISO_STEPS`, `IsoStepKey`); vista `/plantillas/sgai-iso42001`; se calcula, no se guarda.
- **Normativa:** ISO/IEC 42001, cláusulas 4 a 10.

| Paso | Valor | Se completa cuando |
|---|---|---|
| 1. Contexto y alcance | `alcance` | El alcance está descrito, hay algún sistema dentro y §4.1 a §4.4 están resueltas |
| 2. Liderazgo y política | `politica` | §5.1, §5.2 y §5.3 están resueltas |
| 3. Declaración de Aplicabilidad | `declaracion` | La Declaración está aprobada |
| 4. Cláusulas 6 a 10 | `clausulas` | Están resueltas las 18 cláusulas de los capítulos 6 a 10, salvo §9.2 y §9.3 |
| 5. Auditoría interna | `auditoria` | §9.2 está resuelta |
| 6. Revisión por la dirección | `revision` | §9.3 está resuelta |

### Marco aplicable
- **Definición:** cada marco normativo que la organización ha declarado aplicable: AI Act, ISO/IEC 42001, RGPD, DORA, etc.
- **No usar:** «módulo normativo».
- **En el código:** `organizations.normative_modules` (decisión 31 del inventario).
- > TODO: confirmar la lista cerrada de marcos aplicables y dónde se seleccionan en la interfaz.

### Rol en la cadena de valor
- **Definición:** papel que tiene la organización respecto a un sistema de IA según el AI Act. Determina qué obligaciones le aplican y qué documentos del expediente se redactan ([aplicabilidad de un documento](#aplicabilidad-de-un-documento), DP-11). Un sistema puede tener varios. Es proveedora quien lo declara, también por el Art. 25 (marca propia, modificación sustancial o cambio de finalidad); sin roles declarados, la organización no se considera proveedora. Se ve en la ficha del sistema y se cambia al editarlo («Tu papel frente a este sistema»).
- **No usar:** «tipo de operador», «rol AI Act».
- **En el código:** enum `fluxion.value_chain_role`; `ai_systems.value_chain_roles`; `compliance.obligations.applies_to_roles`.
- **Normativa:** AI Act, Art. 3.8 (operador).

| Término | Valor en el código | Normativa |
|---|---|---|
| Proveedor | `provider` | AI Act, Art. 3.3 |
| Responsable del despliegue | `deployer` | AI Act, Art. 3.4 |
| Representante autorizado | `authorised_representative` | AI Act, Art. 3.5 |
| Importador | `importer` | AI Act, Art. 3.6 |
| Distribuidor | `distributor` | AI Act, Art. 3.7 |

No usar: «usuario» para responsable del despliegue (término de borradores anteriores del AI Act), «fabricante» para proveedor.

### Clasificación AI Act
- **Definición:** proceso que determina el ámbito y el nivel de riesgo AI Act de un sistema de IA y, con ellos, sus obligaciones. La calcula el **motor de clasificación** (uno solo para toda la aplicación) a partir de los **supuestos AI Act** del sistema; el Asistente de clasificación AI Act puede proponer otra, y una persona la confirma al conciliar. Cada clasificación queda versionada, con su fundamento y la versión de las reglas.
- **Clasificación aproximada:** la que hace el motor cuando el sistema no tiene supuestos AI Act, a partir de su dominio y su tipo de output. Lleva un aviso que lo indica.
- **Pendiente de revisar con el motor nuevo:** marca de los sistemas clasificados antes del motor único (B13a). Desaparece al conciliar una reclasificación.
- **Clasificación preliminar:** la que el mismo motor calcula con las respuestas del cuestionario preliminar, antes de que exista el sistema. Se muestra en el panel **Clasificación preliminar** del cuestionario y en el listado («Preliminar: …»), y se guarda al completar el cuestionario. Es orientativa: la clasificación del sistema se fija al darlo de alta.
- **No usar:** «categorización», «scoring AI Act», «motor de reglas» (hubo dos; ahora es el motor de clasificación).
- **En el código:** motor en `apps/web/lib/ai-act` (`AIACT_RULES_VERSION`); `fluxion.classification_events` (`method` ∈ `initial`, `rules_engine`, `ai_agent`, `manual_review`); `ai_systems.aiact_risk_level`, `aiact_result`, `aiact_review_pending`.
- **Normativa:** AI Act, Art. 5, 6 y 50; Anexo III.

### Supuestos AI Act
- **Definición:** respuestas concretas sobre lo que hace un sistema que determinan su clasificación: exclusiones del Art. 2, prácticas del Art. 5 y sus excepciones, Anexo I, puntos del Anexo III, excepción del Art. 6.3, supuestos del Art. 50 y relación con modelos GPAI. Sin respuesta no equivale a «no».
- Se recogen en el cuestionario preliminar y en el bloque **Supuestos AI Act** del alta y de la edición del sistema, con las mismas preguntas. Al dar de alta un sistema desde un cuestionario, el bloque llega relleno.
- **No usar:** «factores», «criterios».
- **En el código:** `ai_systems.aiact_inputs` (tipo `AiActInputs` en `apps/web/lib/ai-act`); bloque `components/questionnaire/supuestos-ai-act.tsx`.
- **Normativa:** AI Act, Art. 2, 5, 6, 50 y 51 a 55; Anexos I y III.

### Reclasificación
- **Definición:** nueva clasificación de un sistema ya clasificado. Si cambia el conjunto de obligaciones, la organización concilia las diferencias (acepta, excluye o conserva cada obligación).
- **No usar:** «recálculo».
- **En el código:** `fluxion.classification_events` con `status` `pending_reconciliation`; `fluxion.classification_diffs`.

### Nivel de riesgo AI Act
- **Definición:** categoría de riesgo de un sistema de IA según el AI Act.
- **No usar:** «nivel de riesgo» a secas (se confunde con la zona de riesgo del FMEA), «riesgo regulatorio».
- **En el código:** enum `fluxion.aiact_risk_level`. El valor `gpai` está en desuso: el CHECK `chk_ai_systems_aiact_risk_level_sin_gpai` impide guardarlo y solo se conserva en el historial (`classification_events.risk_level`), donde se muestra como «(nivel antiguo)».

| Término | Valor | Normativa |
|---|---|---|
| Práctica prohibida | `prohibited` | AI Act, Art. 5 |
| Alto riesgo | `high` | AI Act, Art. 6 y Anexo III |
| Riesgo limitado (obligaciones de transparencia) | `limited` | AI Act, Art. 50 |
| Riesgo mínimo | `minimal` | Sin obligaciones específicas |
| Pendiente de clasificar | `pending` | — |

- **Modelo de IA de uso general (GPAI)** no es un nivel de riesgo: es una categoría aparte (ver «Categoría GPAI»). Un sistema basado en un modelo GPAI se clasifica por lo que hace (decisión DP-10 y D3, 2026-10-20).
- Los sistemas que tenían el nivel GPAI pasaron a la categoría GPAI, con el nivel «Pendiente de clasificar» y la marca «Pendiente de revisar con el motor nuevo» (B13d).

### Categoría GPAI
- **Definición:** relación de un sistema u organización con los modelos de IA de uso general, independiente del nivel de riesgo. Valores: **Proveedor de modelo GPAI** (la organización desarrolla un modelo GPAI y lo introduce en el mercado), **con riesgo sistémico** (sí, no o sin determinar) y **Sistema basado en un modelo GPAI de terceros** (usa el modelo de otro, por ejemplo por API; es informativo y no genera obligaciones de proveedor de modelo).
- **En la interfaz:** la ficha del sistema muestra la categoría junto al nivel («Proveedor de modelo GPAI», con « · riesgo sistémico» o « · riesgo sistémico sin determinar», o «Basado en un modelo GPAI de terceros», forma abreviada del término); el listado del inventario marca a los proveedores de modelo con la etiqueta «GPAI» y los filtra con **Categoría GPAI**.
- **No usar:** «nivel GPAI», «riesgo GPAI».
- **En el código:** `ai_systems.is_gpai` (proveedor de modelo GPAI), `gpai_systemic_risk` (`yes`, `no`, `unknown`) y `gpai_third_party_based`; en el resultado del motor, `aiact_result.gpai` (`modelProvider`, `systemicRisk`, `thirdPartyBased`).
- **Normativa:** AI Act, Art. 3.63, 51, 53 y 55.

### Ámbito del AI Act
- **Definición:** si un sistema queda sujeto al AI Act. Valores: **Dentro del ámbito**, **Fuera del ámbito** (con su motivo, por ejemplo uso puramente personal o fines exclusivamente militares) y **No es un sistema de IA** (no cumple la definición del Art. 3.1). Solo los sistemas dentro del ámbito tienen nivel de riesgo.
- **No usar:** «exento», «no aplica» a secas.
- **En el código:** `ai_systems.aiact_scope` (`in_scope`, `out_of_scope`, `not_ai_system`, `pending`) y `aiact_scope_reason`, aparte del nivel de riesgo (decisión DP-10, B13a).
- **Normativa:** AI Act, Art. 2 y Art. 3.1.

### Obligación
- **Definición:** requisito normativo concreto que aplica a un sistema de IA según su clasificación AI Act y el rol de la organización en la cadena de valor: el nivel de riesgo, la categoría GPAI, los supuestos del Art. 50 (cada apartado obliga al proveedor o al responsable del despliegue), la excepción del Art. 6.3 y los supuestos del Art. 27.1. CompaaS IA lo sugiere y la organización lo acepta, lo resuelve o lo excluye.
- **Obligación retirada:** obligación del catálogo que ya no se sugiere a ningún sistema, pero se conserva en los sistemas que la tenían (por ejemplo, el Art. 50 sin dividir, sustituido por los Art. 50.1 a 50.4). El catálogo la marca como «Retirada».
- **No usar:** «requisito» (reservado para el catálogo `compliance.requirements`, sin uso), «deber».
- **En el código:** catálogo `compliance.obligations` (códigos `AI-ACT-ART…`, `retired_at` para las retiradas); por sistema, `fluxion.system_obligations` con `status` ∈ `suggested`, `pending`, `in_progress`, `resolved`, `blocked`, `excluded`.
- **Normativa:** cada obligación referencia su artículo (`compliance.obligations.article`).

---

## 3. Riesgo

### Riesgo
- **Definición:** en CompaaS IA, posibilidad de que un sistema de IA cause un daño, medida mediante sus modos de fallo. El riesgo de un sistema se expresa con su zona de riesgo.
- **No usar:** «amenaza», «vulnerabilidad» (son tipos de causa, no el riesgo).
- **Normativa:** AI Act, Art. 3.2 y Art. 9 (sistema de gestión de riesgos); ISO/IEC 42001, §6.1.2.

### Modo de fallo
- **Definición:** forma concreta en que un sistema de IA puede fallar y causar daño (por ejemplo, «deriva del modelo» o «inyección de prompts»). CompaaS IA mantiene un catálogo de modos de fallo y activa en cada sistema los que le aplican.
- **No usar:** «riesgo» (un riesgo se materializa a través de uno o varios modos de fallo), «vector de riesgo», «amenaza».
- **En el código:** catálogo `compliance.failure_modes`; por sistema, `fluxion.system_failure_modes`.

### Dimensión de riesgo
- **Definición:** cada una de las seis áreas en que se agrupan los modos de fallo.
- **No usar:** «categoría de riesgo», «tipo de riesgo».
- **En el código:** `compliance.risk_dimensions`.

| Término | Valor | Descripción del catálogo |
|---|---|---|
| Técnica | `tecnica` | Riesgos técnicos y de rendimiento |
| Seguridad | `seguridad` | Riesgos de seguridad y ciberataques |
| Ética | `etica` | Riesgos éticos y sesgos |
| Gobernanza | `gobernanza` | Riesgos de gobernanza y procesos |
| ROI | `roi` | Riesgos de retorno de inversión |
| Legal tipo B | `legal_b` | Riesgos legales y de propiedad intelectual |

- > TODO: confirmar el nombre de negocio de «Legal tipo B», que no se explica en el código, y el de «ROI».

### Origen normativo del modo de fallo
- **Definición:** marco del que procede un modo de fallo: AI Act, ISO/IEC 42001, ISO/IEC 27001, RGPD, otra norma, buena práctica o negocio.
- **No usar:** «fuente».
- **En el código:** `compliance.failure_modes.origin`; `compliance.failure_mode_norm_refs`.

### Familia causal
- **Definición:** cadena típica de causas y efectos que agrupa modos de fallo relacionados en el [grafo causal](#grafo-causal). Hay ocho, de la A a la H. Por ejemplo, la A es «Drift y calidad de datos → sesgo → discriminación».
- **No confundir** con la [familia de activación](#familia-de-activación), que es la que usa la estimación por familia.
- **No usar:** «cluster», «grupo de riesgos».
- **En el código:** `compliance.causal_families`.

### Familia de activación
- **Definición:** grupo de modos de fallo que el motor de activación activa por una misma característica del sistema, por ejemplo «IA generativa y contenido sintético» o «Decisión o impacto sobre personas». El motor define veinte, y cada sistema activa las que le aplican (diez en el sistema de prueba medido en `producto/circuito.md`). Un modo puede estar en varias. Es la familia de la [estimación por familia](#estimación-por-familia).
- **No confundir** con la [familia causal](#familia-causal) (A-H, grafo causal).
- **No usar:** «familia causal» para este concepto, «cluster».
- **En el código:** `FAILURE_MODE_ACTIVATION_FAMILIES` en `lib/failure-modes/activation-engine.ts`; `system_failure_modes.activation_family_ids`, `activation_family_labels`; vista `fluxion.v_fmea_item_families`.

### Relación causal
- **Definición:** vínculo entre dos nodos del grafo causal que indica que uno causa, amplifica, habilita o se correlaciona con otro.
- **No usar:** «dependencia».
- **En el código:** `compliance.causal_relationships`, con `type` ∈ `causes`, `amplifies`, `enables`, `correlates`.

### Grafo causal
- **Definición:** red de nodos y relaciones causales que muestra cómo se encadenan los modos de fallo.
- **No usar:** «mapa de riesgos».
- **En el código:** `compliance.causal_nodes`, `compliance.causal_relationships`; vista `/datos/catalogo-causal`.

### Criterios R.I.D.E.
- **Definición:** cuatro criterios, puntuados de 0 a 3, con los que el catálogo calcula la severidad por defecto de cada modo de fallo:
  - **R:** exposición regulatoria.
  - **I:** irreversibilidad del daño.
  - **D:** dificultad de detección estructural.
  - **E:** extensión del impacto.
- **No usar:** «RIDE» sin puntos en textos formales.
- **En el código:** `compliance.failure_modes.r_value`, `i_value`, `d_value`, `e_value`, `w_calculated`.
- > TODO: confirmar la fórmula de cálculo. `recursos/fluxion_plan_compliance_riesgos.md` define `S_default = round(2 + (W − 1) × 7)` con `W = 1 + (R+I+D+E)/12`, pero la acción de alta de `/datos/modos-de-fallo` tiene un comentario que duda de la fórmula y no la calcula.

### Severidad por defecto (S_default)
- **Definición:** gravedad de un modo de fallo en abstracto, independiente del sistema, en una escala de 2 a 9. La fija el catálogo y no cambia.
- **No usar:** «severidad base», «impacto».
- **En el código:** `compliance.failure_modes.s_default`; `fmea_items.s_default_frozen`.

### Ocurrencia (O)
- **Definición:** probabilidad de que un modo de fallo se produzca en el sistema concreto, en una escala de 1 a 5. Etiquetas: 1-2 «Improbable», 3 «Moderado», 4-5 «Probable».
- **No usar:** «probabilidad» a secas, «frecuencia».
- **En el código:** `fmea_items.o_value`.

### Detectabilidad real (D_real)
- **Definición:** facilidad con que la organización detectaría el modo de fallo en el sistema concreto, según la observabilidad, el testing y los controles que tiene hoy. Escala de 1 a 5, donde un valor alto significa más difícil de detectar. Etiquetas: 1-2 «Detectable», 3 «Moderado», 4-5 «Difícil de detectar».
- **No usar:** «detección», «D» a secas (se confunde con el criterio D de R.I.D.E.).
- **En el código:** `fmea_items.d_real_value`.

### Severidad actual (S_actual)
- **Definición:** gravedad de un modo de fallo en el sistema concreto, evaluada por una persona a partir de la severidad por defecto, la ocurrencia y la detectabilidad real. Escala de 2 a 9. CompaaS IA sugiere un valor, y apartarse mucho de la severidad por defecto exige justificación.
- **No usar:** «severidad evaluada», «riesgo actual».
- **En el código:** `fmea_items.s_actual`; `calculateSuggestedSActual` en `lib/fmea/domain.ts`.

### Severidad residual (S_residual)
- **Definición:** severidad prevista de un modo de fallo una vez implantado el control planificado. Solo cuenta para la zona de riesgo cuando la evidencia del control está verificada.
- **No usar:** «riesgo residual» (en `ai_systems.residual_risk` designa otra cosa: una valoración global declarada en la ficha).
- **En el código:** `fmea_items.s_residual`; `treatment_actions`.

### Zona de riesgo
- **Definición:** nivel de riesgo de un sistema de IA según su análisis de modos de fallo. Se calcula con dos criterios, la severidad actual más alta y el perfil agregado (cuántos modos superan ciertos umbrales y en cuántas dimensiones), y nunca queda por debajo del suelo AI Act. La zona determina el nivel de aprobación, la frecuencia de revisión y el plazo del plan de tratamiento.
- **No usar:** «nivel de riesgo» (reservado para el AI Act), «semáforo», «score».
- **En el código:** `FmeaZone` en `lib/fmea/domain.ts`; `fmea_evaluations.cached_zone`.

| Término | Valor | Color | Nivel de aprobación | Revisión | Plazo por defecto |
|---|---|---|---|---|---|
| Zona I · Crítico | `zona_i` | rojo | Nivel 3 · Dirección | mensual | 30 días |
| Zona II · Alto | `zona_ii` | naranja | Nivel 2 · Comité | trimestral | 90 días |
| Zona III · Moderado | `zona_iii` | cian | Nivel 1 · Responsable | semestral | 180 días |
| Zona IV · Aceptable | `zona_iv` | verde | Nivel 1 · Responsable | anual | 365 días |

### Suelo AI Act
- **Definición:** zona de riesgo mínima que impone el nivel de riesgo AI Act, sea cual sea el resultado del análisis de modos de fallo:
  - Práctica prohibida → Zona I.
  - Alto riesgo → Zona II.
  - Riesgo limitado → Zona III.
  - Resto → Zona IV.
- **No usar:** «mínimo regulatorio».
- **En el código:** `getAiActZoneFloor` en `lib/fmea/domain.ts`; `treatment_plans.ai_act_floor`.

### Activación de modos de fallo
- **Definición:** selección automática, por reglas o por IA, o manual de los modos de fallo del catálogo que aplican a un sistema de IA según sus características.
- **No usar:** «asignación de riesgos».
- **En el código:** `fluxion.system_failure_modes.activation_source` ∈ `rule`, `ai`, `manual`; `lib/failure-modes/activation-engine.ts`.

### Priorización
- **Definición:** decisión sobre qué modos de fallo activados entran en el análisis de modos de fallo. Solo los priorizados se evalúan.
- **No usar:** «triaje», «filtrado».
- **En el código:** `system_failure_modes.priority_status`, `priority_score` (0-100), `priority_level`.

| Término | Valor |
|---|---|
| Por revisar | `pending_review` |
| Priorizado | `prioritized` |
| En vigilancia | `monitoring` |
| Descartado | `dismissed` |

### Análisis de modos de fallo (FMEA)
- **Definición:** evaluación de los modos de fallo priorizados de un sistema de IA. Para cada uno se fijan la ocurrencia, la detectabilidad real y la severidad actual, y de ahí resulta la zona de riesgo. Se versiona, y una versión aprobada da lugar al plan de tratamiento.
- **No usar:** «AMFE», «evaluación de riesgos» a secas, «FMEA» sin el nombre largo la primera vez.
- **En el código:** `fluxion.fmea_evaluations` (`state` ∈ `draft`, `in_review`, `approved`, `superseded`); `fluxion.fmea_items`.
- **Normativa:** AI Act, Art. 9; ISO/IEC 42001, §6.1.2 y §8.2.

### Segunda revisión
- **Definición:** revisión adicional obligatoria cuando el evaluador reduce la severidad actual de un modo de fallo en 3 puntos o más respecto a la severidad por defecto.
- **No usar:** «doble validación».
- **En el código:** `fmea_items.second_review_status`; `requiresSecondReview` en `lib/fmea/domain.ts`.

### Estimación por familia
- **Definición:** forma de evaluar la ocurrencia y la detectabilidad real de todos los modos de fallo de una [familia de activación](#familia-de-activación) a la vez, con una justificación común de al menos 50 caracteres. Es la forma de evaluar por defecto del análisis de modos de fallo: las familias se ordenan por criticidad y los modos solo se tocan como excepción ([ajuste manual](#ajuste-manual)). Si un modo está en varias familias estimadas, toma la ocurrencia y la detectabilidad más altas. Cada cambio queda en el historial del modo.
- **No usar:** «evaluación masiva».
- **En el código:** `fluxion.fmea_family_estimates`; `fmea_items.estimate_source` ∈ `family`, `manual`, y `estimate_families`; `lib/fmea/families.ts`; eventos `family_estimated`, `family_withdrawn` y `family_exception` de `fluxion.fmea_item_history`.

### Ajuste manual
- **Definición:** valoración de un modo de fallo hecha uno a uno (confirmar, posponer o cambiar sus valores en la lista), que prevalece sobre la estimación por familia: aplicar o retirar la estimación de su familia ya no lo modifica. **Volver a la estimación de familia** deshace el ajuste y **Restablecer a pendiente** lo borra.
- **No usar:** «override», «excepción manual».
- **En el código:** `fmea_items.estimate_source = 'manual'`; `draftMakesManual` en `lib/fmea/families.ts`.

### Severidad de referencia
- **Definición:** severidad con la que se ordena y se cuenta un modo de fallo durante el análisis: la [severidad actual](#severidad-actual-s_actual) si está confirmado y la [severidad por defecto](#severidad-por-defecto-s_default) si no. La usan el resumen al entrar («M con severidad 8 o más»), el orden por criticidad y el filtro **S ≥ 8**.
- **No usar:** «severidad efectiva», «criticidad» como valor numérico.
- **En el código:** `referenceSeverity` en `lib/fmea/families.ts`.

### Plan parcial
- **Definición:** envío a aprobación de un análisis de modos de fallo con los modos críticos (severidad por defecto o actual de 8 o más) y todos los de sus familias de activación evaluados, dejando el resto para la [segunda ronda](#segunda-ronda). Para no infravalorar el riesgo, la zona del envío cuenta los modos diferidos con su severidad por defecto. Sin modos críticos no aplica. Decisión DP-08.
- **No usar:** «evaluación incompleta», «envío provisional».
- **En el código:** `partialSubmission` y `withDeferredAtDefault` en `lib/fmea/families.ts`; `fmea_evaluations.deferred_items_count` (0 = envío completo).

### Segunda ronda
- **Definición:** evaluación de los modos de fallo que quedaron sin evaluar en un plan parcial. Se hace en la versión siguiente del análisis, que copia los modos evaluados y deja pendientes los diferidos. El plan parcial fija su fecha límite, y la próxima revisión de la evaluación aprobada no pasa de ella.
- **No usar:** «segunda revisión» (es otra cosa: ver [segunda revisión](#segunda-revisión)).
- **En el código:** `fmea_evaluations.deferred_items_count`, `second_round_due_date`; **Nueva versión** (`startFmeaReevaluationAction`).

### Riesgo de negocio
- **Definición:** riesgo que afecta a la viabilidad o al retorno de un sistema de IA y que no se evalúa en el análisis de modos de fallo, porque no comparte su escala. Se valora con probabilidad e impacto de 1 a 5; su producto es la exposición.
- **No usar:** «riesgo ROI», «riesgo económico».
- **En el código:** `fluxion.business_risk_assessments` (`exposure` = `probability` × `impact`).
- **Normativa:** ISO/IEC 42001, §6.1 (riesgos para los objetivos de la organización).

---

## 4. Tratamiento y aprobación

### Plan de tratamiento
- **Definición:** conjunto de acciones que decide la organización para los modos de fallo de un análisis aprobado. Tiene zona de partida, zona objetivo, plazo y nivel de aprobación. Compara sus controles con los del Anexo A que la [Declaración de Aplicabilidad](#declaración-de-aplicabilidad-iso-42001) marca como aplicables: cada uno queda «Implantado», «Previsto», «No cubierto por el plan» o «Se gestiona en la Declaración».
- **No usar:** «plan de acción», «plan de mitigación».
- **En el código:** `fluxion.treatment_plans` (`status` ∈ `draft`, `in_review`, `approved`, `in_progress`, `closed`, `superseded`; `annex_a_conclusion`); comparación en `lib/soa/annex-comparison.ts`.
- **Normativa:** AI Act, Art. 9.2.d; ISO/IEC 42001, §6.1.3 y §8.3.

### Acción de tratamiento
- **Definición:** decisión sobre un modo de fallo dentro del plan de tratamiento, con una opción de tratamiento, un responsable, un plazo y, si procede, un control y su evidencia.
- **No usar:** «medida», «tarea» (la acción puede generar una tarea, pero no es una tarea).
- **En el código:** `fluxion.treatment_actions` (`status` ∈ `pending`, `in_progress`, `evidence_pending`, `completed`, `accepted`, `cancelled`).

### Opción de tratamiento
- **Definición:** tipo de respuesta a un modo de fallo.
- **No usar:** «estrategia», «respuesta».
- **En el código:** enum `fluxion.treatment_option`.

| Término | Valor | Regla |
|---|---|---|
| Mitigar | `mitigar` | Única opción que lleva control asociado |
| Aceptar | `aceptar` | Exige justificación de al menos 100 caracteres; no se permite con severidad 9; revisión periódica |
| Transferir | `transferir` | — |
| Evitar | `evitar` | — |
| Posponer con revisión | `diferir` | Revisión periódica |

### Revisión periódica
- **Definición:** reevaluación programada de las acciones de tratamiento aceptadas o pospuestas, con la frecuencia que marca la zona de riesgo. Se ven en **Planes**, con el filtro **Pendientes de revisar**.
- **No usar:** «recordatorio», «seguimiento».
- **En el código:** `fluxion.treatment_action_reviews`; vista `/planes?reviews=1` (`/planes/revisiones-pendientes` redirige a ella).

### Objetivo no alcanzado
- **Definición:** situación de una mitigación cerrada cuya [severidad residual](#severidad-residual-s_residual) queda por encima del objetivo del plan o no se ha registrado. En los indicadores se da como porcentaje de las mitigaciones cerradas.
- **No usar:** «slippage», «desviación».
- **En el código:** `slippageRate` en `lib/treatment-plans/data.ts`; `treatment_actions.s_residual_achieved` y `s_residual_target`.

### Control
- **Definición:** medida concreta que la organización implanta en un sistema de IA para reducir un modo de fallo. Se instancia a partir de una plantilla de control o se crea como **control propio**.
- **No usar:** «salvaguarda», «mitigación».
- **En el código:** `fluxion.controls` (`status` ∈ `planned`, `partial`, `implemented`, `excluded`).
- **Normativa:** ISO/IEC 42001, §6.1.3 y Anexo A.
- > TODO: confirmar el término. La interfaz llama «Medidas» al catálogo de plantillas de control (`/datos/medidas`). Propuesta: «Control» en toda la documentación y «Medida» como sinónimo desaconsejado.

### Control propio
- **Definición:** control que la organización crea sin partir de una plantilla del catálogo, con su título y su descripción. Se usa cuando ninguna plantilla encaja con el modo de fallo que se quiere mitigar. Puede indicar a qué controles del Anexo A equivale.
- **No usar:** «control libre», «control manual».
- **En el código:** `fluxion.controls` con `template_id` nulo y `title`, `description`, `soa_control_codes`.

### Plantilla de control
- **Definición:** control genérico del catálogo (CTL-001 a CTL-059) que se puede asociar a modos de fallo y aplicar a un sistema.
- **No usar:** «medida tipo».
- **En el código:** `compliance.control_templates`; `compliance.failure_mode_control_refs`.

### Flujos de aprobación
- **Definición:** circuito por el que pasan los objetos que requieren aprobación antes de darse por buenos: planes de tratamiento, evaluaciones de impacto, documentos, la Declaración de Aplicabilidad, evidencias y [disposiciones de brechas](#disposición-de-la-brecha) que gobierne una política. Cada objeto abre una solicitud al enviarse a aprobación y se decide en la bandeja de Aprobaciones. Una **política** fija los pasos sucesivos y quién interviene en cada uno: un rol, una persona, un comité concreto, un tipo de comité o una función de gobierno; los dos últimos se resuelven al abrir la solicitud y, si el comité no está constituido o la función no está designada, decide un **rol de respaldo**. Un paso puede ser de aprobación o de consulta ([paso de consulta](#paso-de-consulta)), y puede entrar solo en determinados casos ([paso condicional](#paso-condicional)). Admite delegaciones con fecha de fin. Quien solicita no aprueba, salvo que la política lo permita, y el Auditor nunca decide. Cada organización recibe políticas por defecto con el mapa de aprobaciones del modelo de gobierno, y puede tener varias por tipo de objeto con condiciones distintas (nivel del plan, plantilla del expediente, tipo de brecha): se aplica la más específica. Las solicitudes se pueden cancelar y, si la política lo fija, caducan. Está disponible en todos los planes.
- **No usar:** «workflow», «validación».
- **En el código:** `fluxion.approval_policies` (`conditions`, `is_default`, `expires_after_days`), `approval_policy_steps` (`approver_type` ∈ `role`, `profile`, `committee`, `committee_type`, `function`; `fallback_role`; `kind`; `condition`), `approval_requests` (`context`, `expires_at`), `approval_decisions`, `approval_delegations`; enum `approval_object_type`.

### Paso de consulta
- **Definición:** paso de un flujo de aprobación en el que quien interviene emite un **dictamen** en lugar de un voto: favorable o desfavorable, siempre razonado y sin abstención. El dictamen consta en la solicitud y en el acta, pero no decide: la solicitud pasa al paso siguiente, y quien aprueba decide con el dictamen delante. Si al abrir la solicitud no hay nadie a quien consultar, el paso se omite y queda constancia; no tiene rol de respaldo. Por ejemplo, el dictamen del DPO en la evaluación de impacto AISIA, la FRIA y la DPIA.
- **No usar:** «voto consultivo», «informe previo».
- **En el código:** `approval_policy_steps.kind = 'consultation'`; el dictamen es una fila de `approval_decisions` (`approved` = favorable, `rejected` = desfavorable).

### Paso condicional
- **Definición:** paso de un flujo de aprobación que solo entra si el objeto cumple una condición al abrir la solicitud. Por ejemplo, la consulta al CISO solo en los planes de tratamiento con controles de seguridad (alguna acción «Mitigar» sobre un modo de fallo de la dimensión Seguridad). Si no se cumple, el paso no entra y queda constancia en el acta.
- **No usar:** «paso opcional».
- **En el código:** `approval_policy_steps.condition`, evaluada sobre `approval_requests.context` (hoy, `has_security_controls`).

### Nivel de aprobación
- **Definición:** nivel de autoridad que debe aprobar un plan de tratamiento, determinado por la zona de riesgo de partida.
- **No usar:** «nivel de firma».
- **En el código:** enum `fluxion.approval_level`; `getApprovalLevelForZone` en `lib/fmea/treatment-plan.ts`.

| Término | Valor | Zona |
|---|---|---|
| Nivel 1 · Responsable | `level_1` | Zonas III y IV |
| Nivel 2 · Comité | `level_2` | Zona II |
| Nivel 3 · Dirección | `level_3` | Zona I |

- Quién aprueba cada nivel (DP-01): nivel 1, el Responsable del SGAI; nivel 2, el Comité de Riesgos de IA; nivel 3, la Revisión por la Dirección, que puede delegar la aprobación de los planes de Zona I con fecha de fin.
- Se aplica con las políticas por defecto de Flujos de aprobación. Si el comité del nivel no está constituido, decide el rol de respaldo: el Responsable del SGAI en el nivel 2 y un Directivo en el nivel 3.

### Comité
- **Definición:** órgano colegiado de gobierno de la IA de la organización. Tipos: Comité de IA, Comité de Riesgos de IA, Revisión por la Dirección y Comité técnico / validación de modelos (opcional). Sus miembros tienen un papel en el comité: Presidente, Secretario, Miembro o Asesor. Cada comité fija su quórum y su regla de desempate.
- **No usar:** «grupo de trabajo».
- **En el código:** `fluxion.committees` (`type` ∈ `ai_committee`, `risk_committee`, `director_review`, `technical_committee`; `quorum`, `tie_break`); `fluxion.committee_members` (`committee_role`).
- **Normativa:** la Revisión por la Dirección corresponde a ISO/IEC 42001, §9.3.

---

### Comité técnico / validación de modelos
- **Definición:** comité opcional, formado por perfiles técnicos (MLOps, ciencia de datos, responsables de sistema), que revisa la calidad técnica de un sistema antes del Comité de Riesgos de IA.
- **No usar:** «comité de modelos».
- **En el código:** `fluxion.committees.type = 'technical_committee'`.

### Asesor (voz sin voto)
- **Definición:** papel de un miembro de comité que participa con voz pero sin voto: no vota, no cuenta para el quórum y no puede aprobar en Flujos de aprobación. Es el papel del DPO y del auditor externo en los comités.
- **No usar:** «invitado», «observador».
- **En el código:** `fluxion.committee_members.committee_role = 'advisor'`.

### Quórum
- **Definición:** número de miembros con voto de un comité necesarios para decidir. Si no se fija, es la mayoría de los miembros con voto. Cada comité indica también cómo se resuelve un empate: voto del presidente o elevación al órgano superior.
- **No usar:** «mínimo de votos».
- **En el código:** `fluxion.committees.quorum` (nulo = mayoría) y `tie_break` (`chair`, `escalate`).

### Sesión de comité
- **Definición:** reunión de un [comité](#comité), que se convoca en **Organización › Comités** con fecha, lugar y orden del día. Es **Ordinaria**, **Extraordinaria** o, solo en el comité Revisión por la Dirección, **Revisión por la dirección**. Pasa por **Convocada**, **En curso** y **Celebrada**, o se **Cancela** con un motivo. El orden del día puede incluir las solicitudes de aprobación pendientes del comité: la sesión deja constancia de que se trataron, pero los votos se emiten en Flujos de aprobación. Se marcan los asistentes, con el [quórum](#quórum) del comité; los **invitados** son personas ajenas al comité que asisten sin voto (distintos del [asesor](#asesor-voz-sin-voto), que es miembro). La gestionan el Administrador, el Responsable del SGAI, el CAIO y el presidente o el secretario del comité.
- **No usar:** «reunión» a secas, «junta».
- **En el código:** `fluxion.committee_sessions` (`session_type` ∈ `ordinary`, `extraordinary`, `management_review`; `status` ∈ `scheduled`, `in_progress`, `completed`, `cancelled`).

### Acta de la sesión
- **Definición:** constancia escrita de una [sesión de comité](#sesión-de-comité): orden del día, asistentes y quórum, desarrollo y acuerdos. Al cerrar la sesión queda bloqueada y su PDF se registra como evidencia válida de la organización. Es distinta del [acta](#acta) de una decisión de aprobación.
- **No usar:** «minuta».
- **En el código:** `committee_sessions.minutes_text`, `minutes_locked`, `minutes_evidence_id`; `lib/governance/committee-session-server.ts`.

### Acuerdo
- **Definición:** decisión tomada en una [sesión de comité](#sesión-de-comité), que puede ir ligada a un punto del orden del día y llevar responsable y fecha límite. Al cerrar la sesión, cada acuerdo con responsable crea una tarea **Acuerdo de comité**.
- **No usar:** «decisión» (reservado a los votos de Flujos de aprobación), «resolución».
- **En el código:** `committee_sessions.decisions`; tareas con `source_type = 'committee_session'`.

### Revisión por la dirección
- **Definición:** [sesión](#sesión-de-comité) del comité Revisión por la Dirección en la que la alta dirección revisa el [SGAI](#sgai-sistema-de-gestión-de-la-ia). Se celebra al menos cada 12 meses. Al convocarla, el orden del día recoge las entradas de la norma (acciones de revisiones anteriores, cambios en las cuestiones internas y externas y en las partes interesadas, desempeño del SGAI, auditoría y oportunidades de mejora) con los datos de la aplicación desde la revisión anterior, dos puntos sobre el compromiso de la dirección (recursos del SGAI y comunicación de su importancia) y un último punto para sus resultados. Al cerrarla, su [acta](#acta-de-la-sesión) acredita la [cláusula](#cláusula-del-sistema-de-gestión) §9.3 y se vincula también a §7.1 y §5.1 si se trataron esos dos puntos. Treinta días antes de cumplirse los 12 meses, o ya si nunca se ha celebrado, se crea la tarea **Celebrar la revisión por la dirección** para el Responsable del SGAI, en las organizaciones con ISO 42001 entre sus marcos aplicables o con el comité constituido.
- **No usar:** «revisión de la dirección», «comité de dirección» para la sesión.
- **En el código:** `committee_sessions.session_type = 'management_review'` (solo en comités `director_review`); `lib/iso/management-review.ts`; tareas con `source_type = 'management_review'`.
- **Normativa:** ISO/IEC 42001, §9.3, §5.1 y §7.1.

---

## 5. Cumplimiento, evidencias y documentos

### Evidencia
- **Definición:** documento, registro o enlace que demuestra que se cumple una obligación, que un control está implantado o que se ha tratado un modo de fallo. Puede pertenecer a un sistema o a toda la organización, y tiene fecha de caducidad.
- **No usar:** «prueba», «adjunto», «documento soporte».
- **En el código:** `fluxion.system_evidences` (Biblioteca de evidencias). Desde B12 también guarda las evidencias de las acciones del plan de tratamiento (etiqueta `accion-plan`); `fluxion.evidences` queda como histórico y la aplicación ya no escribe en ella.
- La severidad residual de una mitigación solo pasa a la evaluación de riesgos cuando su evidencia es válida; mientras tanto, la acción queda «Evidencia pendiente» (`treatment_actions.status = 'evidence_pending'`).
- **Normativa:** ISO/IEC 42001, §7.5 (información documentada).

### Biblioteca de evidencias
- **Definición:** repositorio único de evidencias de la organización, con versiones, revisión y alertas de caducidad.
- **No usar:** «repositorio documental», «gestor de evidencias».
- **En el código:** vista `/evidencias`.

### Estado de la evidencia
- **Definición:** situación de una evidencia en su ciclo de revisión.
- **En el código:** `system_evidences.status`.

| Término | Valor |
|---|---|
| Borrador | `draft` |
| Pendiente de revisión | `pending_review` |
| Válida | `valid` |
| Rechazada | `rejected` |
| Caducada | `expired` |
| Sustituida | `superseded` |

- **Sustituida:** PDF de un [documento de la organización](#documento-de-la-organización) que ya no es el vigente, o de un [procedimiento](#procedimiento) descartado o retirado. La pone la aplicación, no una persona; la evidencia se conserva para consulta, no se modifica y no cuenta como vigente ni como caducada.

### Tipo de evidencia
- **Definición:** clase de evidencia que espera una obligación (por ejemplo, política, informe de pruebas, acta). Cada obligación indica qué tipos de evidencia la cubren y con qué nivel de exigencia.
- **No usar:** «categoría de documento».
- **En el código:** `compliance.evidence_types` (EVT-*); `compliance.obligation_evidence_types.requirement_level`.

### Brecha
- **Definición:** carencia detectada en el cumplimiento o en el tratamiento del riesgo de un sistema de IA. CompaaS IA las calcula automáticamente.
- **Término admitido:** «gap». Es el que usa la interfaz (**Análisis de gaps**, **Gaps excluidos**) y el habitual entre los profesionales con los que trabaja el producto (decisión del 2026-10-21). En la documentación se puede usar cualquiera de los dos.
- **No usar:** «incumplimiento», «no conformidad» (término de auditoría con otro significado).
- **En el código:** cálculo en `lib/gaps/data.ts`; decisiones en `fluxion.gap_dispositions`.

### Tipo de brecha
- **Definición:** origen de una brecha.
- **No usar:** «capa».
- **En el código:** `GapLayer` en `lib/gaps/data.ts`.

| Término | Valor | Cuándo aparece |
|---|---|---|
| Obligación sin cubrir | `normativo` | Obligación aplicable no resuelta |
| Riesgo sin tratar | `fmea` | Modo de fallo con severidad actual de 7 o más sin mitigación en curso ni cierre |
| Control sin implantar | `control` | Acción de mitigación pendiente de cierre o con evidencia pendiente |
| Control de la Declaración sin implantar | `soa` | Control del Anexo A aplicable en la [Declaración de Aplicabilidad](#declaración-de-aplicabilidad-iso-42001) que no está «Implantado» ni «Externalizado»: una brecha por cada sistema vinculado. Se resuelve en la Declaración; no se excluye. En la interfaz, «Declaración» |
| Evidencia caducada | `caducidad` | Evidencia caducada o con caducidad próxima |

### Disposición de la brecha
- **Definición:** decisión justificada de no cerrar una brecha: se asume o se declara fuera de alcance. La de un «Riesgo sin tratar» o una «Obligación sin cubrir» equivale a aceptar un riesgo o un incumplimiento y pasa por los [flujos de aprobación](#flujos-de-aprobación) (por defecto, la aprueba el Responsable del SGAI): mientras espera, la brecha sigue en la cola; si se rechaza, la disposición se descarta. Las de los otros tipos de brecha no requieren aprobación.
- **Término admitido:** «exclusión» y «excluir» para la acción de registrar la disposición, que es como la llama la interfaz (**Excluir**, **Gaps excluidos**, «Exclusión de gap» en Aprobaciones) (decisión del 2026-10-21).
- **No usar:** «waiver».
- **En el código:** `fluxion.gap_dispositions.disposition`. «Brecha asumida» es `accepted` y «Fuera de alcance» es `not_applicable`; la justificación debe tener al menos 10 caracteres. `status` ∈ `active`, `pending` (esperando aprobación); objeto aprobable `gap_disposition`.

### Instantánea
- **Definición:** copia inmutable de un informe o análisis en una fecha, que se conserva para auditoría y para comparar con otras instantáneas.
- **No usar:** «snapshot», «foto».
- **En el código:** `fluxion.system_report_snapshots` (informes del sistema y análisis de brechas); `fluxion.treatment_plan_snapshots` (planes de tratamiento).

### Declaración de Aplicabilidad ISO 42001
- **Definición:** documento que recoge, para cada uno de los 38 controles del Anexo A de ISO/IEC 42001, si aplica a la organización, por qué y en qué estado de implantación está. Pasa por los estados borrador, en revisión y aprobada.
- **No usar:** «SoA» (salvo entre paréntesis), «matriz de controles».
- **En el código:** `fluxion.organization_soa_controls`; `organization_soa_metadata.lifecycle_status` ∈ `draft`, `under_review`, `approved`; catálogo en `lib/templates/iso42001-catalog.ts`.
- **Normativa:** ISO/IEC 42001, §6.1.3.d y Anexo A.

### Evaluación de impacto del sistema de IA (AISIA)
- **Definición:** evaluación de las consecuencias de un sistema de IA sobre personas, grupos y sociedad. Es una plantilla del [expediente documental](#expediente-documental), con su ciclo (borrador, en revisión, aprobado, sustituido), su aprobación, su PDF y su evidencia. Tiene seis secciones:
  - S1: Descripción del sistema.
  - S2: Datos.
  - S3: Riesgos.
  - S4: Tratamiento.
  - S5: Impacto en las personas.
  - S6: Impacto social.

  S1 y S2 salen de la ficha del sistema; S3 y S4, de la evaluación de riesgos vigente y de su plan; S5 parte de lo que la ficha dice sobre las personas afectadas. El resto se redacta. Una AISIA aprobada satisface los controles A.5.2 a A.5.5 de la Declaración de Aplicabilidad.
- **No usar:** «AISIA» sin el nombre largo la primera vez, «evaluación de impacto» a secas (se confunde con la FRIA y la DPIA).
- **En el código:** `fluxion.documents` con `template_key = 'aisia'`; `lib/documents/derive-aisia.ts`. Las tablas del asistente anterior (`aisia_assessments`, `aisia_sections`) se retiraron en B15c; el tipo de aprobación `aisia_assessment` queda solo en solicitudes antiguas.
- **Normativa:** ISO/IEC 42001, §6.1.4.

### Evaluación de impacto
- **Definición:** módulo que agrupa la evaluación de impacto del sistema de IA (AISIA), el registro de riesgos de negocio y el cuestionario preliminar.
- **No usar:** «impacto» a secas.

### Cuestionario preliminar
- **Definición:** cuestionario previo al alta de un sistema de IA que recoge la información inicial necesaria para orientar su clasificación y evaluación. Calcula una clasificación preliminar (ver «Clasificación AI Act») y, una vez completado, permite dar de alta el sistema en el inventario con sus respuestas.
- **Cuestionario de origen:** el cuestionario desde el que se dio de alta un sistema. Cada sistema tiene como mucho uno; queda vinculado y es de solo lectura (los cambios se hacen en la ficha del sistema). Si se borra el sistema, el cuestionario se desvincula y vuelve a ser editable.
- **No usar:** «encuesta», «pre-alta».
- **En el código:** `fluxion.preliminary_questionnaires` (`status` ∈ `borrador`, `completado`; `classification`; `ai_system_id`, con el índice `uq_preliminary_questionnaires_ai_system` y el trigger `trg_preliminary_questionnaire_locked`); `lib/preliminary-questionnaire/schema.ts`, `to-aiact.ts` (respuestas → supuestos AI Act) y `to-wizard.ts` (respuestas → alta).

### Documentación del sistema
- **Definición:** módulo que genera los documentos regulatorios de un sistema de IA a partir de plantillas: documentación técnica (Anexo IV), evaluación de impacto en los derechos fundamentales (FRIA), evaluación de impacto relativa a la protección de datos (DPIA) y ficha del modelo (model card). Cada documento se redacta, se aprueba y se exporta a PDF.
- **No usar:** «expediente» como nombre del módulo, «doc-engine».
- **En el código:** `fluxion.document_templates` (`key` ∈ `annex_iv`, `fria`, `dpia`, `model_card`); `fluxion.documents`; `fluxion.document_renders`.

| Término | Clave | Normativa |
|---|---|---|
| Documentación técnica (Anexo IV) | `annex_iv` | AI Act, Art. 11 y Anexo IV |
| Evaluación de impacto en los derechos fundamentales (FRIA) | `fria` | AI Act, Art. 27 |
| Evaluación de impacto relativa a la protección de datos (DPIA) | `dpia` | RGPD, Art. 35 |
| Ficha del modelo (model card) | `model_card` | — |

### Expediente documental
- **Definición:** vista de la ficha del sistema donde se redactan y generan los documentos de Documentación del sistema. Cada sistema ve solo los documentos que le aplican según su [aplicabilidad](#aplicabilidad-de-un-documento) (DP-11).
- **No usar:** «expediente técnico» (se confunde con el dossier técnico, ya retirado).
- **En el código:** vista `/inventario/[id]/expediente/[key]`.

### Documento de la organización
- **Definición:** documento que ISO/IEC 42001 pide a la organización y que no pertenece a un sistema de IA. Hay uno de cada: la **Política de IA**, el **Alcance del sistema de gestión** ([documento de alcance](#documento-de-alcance)) y la **Descripción del sistema de gestión** ([ver su entrada](#descripción-del-sistema-de-gestión)) y los procedimientos **Desarrollo responsable de la IA** y **Uso responsable de la IA**. Además, tantos procedimientos propios como hagan falta (ver [Procedimiento](#procedimiento)). Se redacta por apartados con plantilla, se aprueba en [Flujos de aprobación](#flujos-de-aprobación) y, al aprobarse, genera un PDF que queda como evidencia válida y se vincula a su cláusula. La **versión vigente** es la aprobada: lo sigue siendo mientras se prepara la siguiente y pasa a «Sustituido» al aprobarse esta. La **próxima revisión** se cuenta desde la aprobación (12 meses en todos).
- La Política de IA aprobada propone «Resuelta» en §5.2 e «Implantado» en los controles A.2.2 y A.2.3 de la [Declaración de Aplicabilidad](#declaración-de-aplicabilidad-iso-42001), y en A.2.4 desde su segunda versión aprobada. Las propuestas las acepta una persona. El PDF de la versión anterior pasa a «Sustituida» (ver [Estado de la evidencia](#estado-de-la-evidencia)).
- **No usar:** «expediente» (reservado para los documentos de un sistema), «política corporativa».
- **En el código:** `fluxion.documents` sin `ai_system_id`, con `template_key` `ai_policy`, `aims_scope`, `aims_description`, `responsible_development`, `responsible_use` o `procedure`; `ORG_TEMPLATE_KEYS` en `lib/documents/templates.ts`; vista `/plantillas/sgai-iso42001/documentos`.
- **Normativa:** ISO/IEC 42001, §4.3 (alcance), §4.4 (descripción), §5.2 (Política de IA) y §7.5.

### Documento de alcance
- **Definición:** [documento de la organización](#documento-de-la-organización) que fija qué cubre el [SGAI](#sgai-sistema-de-gestión-de-la-ia): actividades, ubicaciones, papel frente a la IA, límites con terceros y exclusiones justificadas. En la aplicación se titula **Alcance del sistema de gestión**. Los sistemas de IA incluidos y el contexto considerado los pone CompaaS IA y quedan fijados al enviarlo a aprobación. Aprobado, propone «Resuelta» en §4.3 mientras no venza su revisión y los sistemas del alcance sean los mismos.
- No sustituye al texto de alcance de la [Declaración de Aplicabilidad](#declaración-de-aplicabilidad-iso-42001), que queda como resumen, ni a las etiquetas, que deciden qué sistemas entran.
- **En el código:** `template_key = 'aims_scope'`; `documents.frozen_data`; `lib/documents/org-scope.ts`.
- **Normativa:** ISO/IEC 42001, §4.3.

### Descripción del sistema de gestión
- **Definición:** [documento de la organización](#documento-de-la-organización) que explica qué procesos forman el [SGAI](#sgai-sistema-de-gestión-de-la-ia), con sus entradas, salidas y responsables, cómo se relacionan y cómo se mantienen. Los comités, las funciones designadas, las políticas de aprobación y los documentos vigentes los pone CompaaS IA y quedan fijados al enviarlo a aprobación. Aprobada, propone «Resuelta» en §4.4 mientras no venza su revisión. Si después cambian los comités, las funciones o las políticas, se avisa y la propuesta se mantiene.
- Si la organización es proveedora de algún sistema de alto riesgo, incluye un bloque opcional con los aspectos de la gestión de la calidad del AI Act, Art. 17.1. Con todos redactados y el documento vigente, propone «Resuelta» en la obligación del Art. 17 de esos sistemas.
- **No usar:** «manual del sistema de gestión», «manual de calidad».
- **En el código:** `template_key = 'aims_description'`; `documents.frozen_data`; `lib/documents/org-system.ts`.
- **Normativa:** ISO/IEC 42001, §4.4; AI Act, Art. 17 (bloque opcional).

### Procedimiento
- **Definición:** [documento de la organización](#documento-de-la-organización) que dice cómo se hace una actividad del [SGAI](#sgai-sistema-de-gestión-de-la-ia) y quién responde de ella. **Desarrollo responsable de la IA** y **Uso responsable de la IA** son únicos y, aprobados, proponen «Implantado» en los controles A.6.1.3 y A.9.2 de la [Declaración de Aplicabilidad](#declaración-de-aplicabilidad-iso-42001) mientras no venza su revisión. Los demás aparecen en **Otros procedimientos**, cada uno con su nombre y sus versiones, y no proponen ningún control. El PDF de todos se vincula a §7.5, que no se propone como resuelta.
- **Descartar y retirar:** solo en los procedimientos propios. **Descartar** borra una versión en borrador. **Retirar** deja sin vigencia un procedimiento aprobado, con su motivo; se conserva para consulta. En los dos casos sus PDF pasan a «Sustituida» (ver [Estado de la evidencia](#estado-de-la-evidencia)).
- **No usar:** «protocolo», «instrucción de trabajo».
- **En el código:** `template_key` `responsible_development`, `responsible_use` o `procedure`; `documents.series_id` y `retired_*`; `lib/documents/org-procedures.ts`.
- **Normativa:** ISO/IEC 42001, §7.5, A.6.1.3 y A.9.2.

### Aplicabilidad de un documento
- **Definición:** si un documento del expediente se exige a un sistema y cómo, según el [rol en la cadena de valor](#rol-en-la-cadena-de-valor) de la organización y la clasificación AI Act del sistema (DP-11). Tiene tres modos:
  - **Se redacta:** CompaaS IA compone el documento y la organización lo completa, lo aprueba y lo entrega en PDF.
  - **[Documentación del proveedor](#documentación-del-proveedor):** el documento no se redacta; se adjunta lo que entrega el proveedor.
  - **No aplica:** el documento no se exige a ese sistema y no se muestra, salvo que ya estuviera redactado.

  Por ejemplo, el Anexo IV se redacta si la organización es proveedora de un sistema de alto riesgo, es documentación del proveedor si el sistema es de alto riesgo y no lo es, y no aplica en el resto. La AISIA se redacta siempre.
- **No usar:** «obligatoriedad», «documento requerido».
- **En el código:** `documentApplicability` en `lib/documents/applicability.ts` (`redactar`, `proveedor`, `no_aplica`).
- **Normativa:** lectura del AI Act pendiente de revisión jurídica (DP-11).

### Documentación del proveedor
- **Definición:** documentos que entrega el proveedor de un sistema de IA de alto riesgo a la organización que no es su proveedora y que esta adjunta como evidencias del sistema en lugar de redactar el Anexo IV o la ficha para el registro UE: instrucciones de uso, declaración UE de conformidad, número de registro en la base de datos de la UE u otra documentación técnica. Siguen la revisión habitual de las evidencias.
- **No usar:** «documentación de terceros», «Anexo IV del proveedor».
- **En el código:** vista `/inventario/[id]/expediente/[key]` en modo `proveedor`; evidencias con las etiquetas `documentacion-proveedor` y `doc-proveedor-<plantilla>`; `PROVIDER_DOC_TYPES` en `lib/documents/applicability.ts`.
- **Normativa:** AI Act, Art. 13 (instrucciones de uso), Art. 47 (declaración UE de conformidad) y Art. 49 (registro).

### Informes del sistema
- **Definición:** informes que CompaaS IA componía con los datos de un sistema de IA: el dossier técnico, la ficha para el registro UE y el informe de brechas del sistema. Desde B16 (DP-06) se consolidan: el dossier técnico se retira (su contenido está en la ficha del sistema y en el Anexo IV), la [ficha para el registro UE](#ficha-para-el-registro-ue) es un documento del [expediente documental](#expediente-documental) y el informe de brechas es el análisis de brechas filtrado por el sistema, con su [instantánea](#instantánea). Las instantáneas guardadas antes se conservan.
- **No usar:** «reportes».
- **En el código:** análisis de brechas por sistema: `/gaps?system_id=…`, `lib/gaps/by-system.ts`; instantáneas antiguas: `lib/ai-systems/{technical-dossier,eu-registry,gap-report}.ts` (solo tipos).

### Ficha para el registro UE
- **Definición:** documento del [expediente documental](#expediente-documental) con los datos del Anexo VIII del AI Act que la organización presenta en la base de datos de la UE. Tiene tres secciones y cada sistema muestra la que le corresponde (DP-11): A, proveedor de un sistema de alto riesgo; B, proveedor que aplica la excepción del Art. 6.3; C, responsable del despliegue que es autoridad pública. Si la organización no es proveedora de un sistema de alto riesgo, aporta en su lugar el número de registro del proveedor como documentación del proveedor. Los sistemas solo de infraestructura crítica se registran a nivel nacional. La presentación es manual: CompaaS IA prepara la información.
- **No usar:** «registro UE» a secas (es la base de datos oficial, no el documento).
- **En el código:** `fluxion.documents` con `template_key = 'eu_registry'`; `lib/documents/derive-eu-registry.ts`; aplicabilidad en `lib/documents/applicability.ts`. La vista anterior `/inventario/[id]/eu-registry` redirige al expediente.
- **Normativa:** AI Act, Art. 49, Art. 71 y Anexo VIII.

### Acta
- **Definición:** documento que deja constancia de una decisión de aprobación. Se genera en todo cierre con decisión (aprobada o rechazada), con los pasos de la política, los votos, los dictámenes y los pasos omitidos; las cancelaciones y caducidades no la llevan. Forma parte del módulo Actas y paquetes de auditoría.
- **No usar:** «minuta».
- **En el código:** plantilla `approval_minutes` en `fluxion.document_templates`; `lib/approvals/minutes.ts`.

---

## 6. Operación y seguimiento

### Incidente
- **Definición:** suceso relacionado con un sistema de IA que la organización registra para investigarlo y, si es grave, notificarlo. Tiene referencia propia (INC-AAAA-NNN), categoría, estado y acciones correctoras.
- **No usar:** «evento», «alerta», «issue».
- **En el código:** `fluxion.ai_incidents` (`status` ∈ `open`, `investigating`, `contained`, `closed`).
- **Normativa:** AI Act, Art. 73.

### Incidente grave
- **Definición:** incidente que causa, directa o indirectamente, fallecimiento o daño grave a la salud, una alteración grave de infraestructuras críticas, la infracción de derechos fundamentales o daños graves a la propiedad o al medio ambiente. Obliga a notificar a la autoridad dentro de un plazo.
- **No usar:** «incidente crítico».
- **En el código:** `ai_incidents.is_serious`; `incident_category` ∈ `death`, `health_harm`, `critical_infrastructure`, `fundamental_rights`, `property_environment`, `other`.
- **Normativa:** AI Act, Art. 3.49 y Art. 73.

### Plazo de notificación
- **Definición:** plazo máximo para notificar un incidente grave a la autoridad, contado desde que la organización tuvo conocimiento de él:
  - 2 días: infraestructura crítica o infracción generalizada.
  - 10 días: fallecimiento.
  - 15 días: resto de casos.
- **No usar:** «SLA», «deadline».
- **En el código:** `incident_notification_days`; `ai_incidents.became_aware_at`, `notification_deadline`.
- **Normativa:** AI Act, Art. 73.2, 73.3 y 73.4.

### Requerimiento de la autoridad
- **Definición:** petición de una autoridad a la organización sobre uno o varios sistemas de IA: información o documentación, medidas correctoras u otra actuación, normalmente con un plazo. Tiene referencia propia (REQ-AAAA-NNN), autoridad, tipo, fecha de recepción, plazo, responsable, respuesta con su fecha, evidencias y tareas; al registrarlo se crea la tarea de responderlo con el plazo como fecha límite. No es un [incidente](#incidente) y su plazo no es el [plazo de notificación](#plazo-de-notificación) del Art. 73. Se gestiona en la pestaña **Requerimientos** de Incidentes.

| Estado | Valor |
|---|---|
| Recibido | `received` |
| En preparación | `in_progress` |
| Respondido | `answered` |
| Cerrado | `closed` |

| Tipo | Valor |
|---|---|
| Solicitud de información | `information` |
| Medidas correctoras | `corrective_measures` |
| Otro | `other` |

- **No usar:** «requerimiento» a secas cuando pueda confundirse con un requisito, «solicitud de la autoridad», «inspección» como término general.
- **En el código:** `fluxion.authority_requests`, `authority_request_systems`, `authority_request_evidences`; origen de tarea `authority_request`.
- **Normativa:** AI Act, Art. 26.12.

### Clasificación del proveedor
- **Definición:** nivel AI Act que el proveedor declara para un sistema de IA que la organización usa sin ser su proveedora: práctica prohibida, alto riesgo, no de alto riesgo por la excepción del Art. 6.3, riesgo limitado o riesgo mínimo. Se compara con la [clasificación AI Act](#clasificación-ai-act) de la organización. Si no coinciden hay **discrepancia**: se registra su motivo y, si se comunicó, cuándo se comunicó al proveedor. Que el proveedor aplique la excepción del Art. 6.3 a un sistema que la organización clasifica de alto riesgo es una discrepancia.
- **No usar:** «clasificación externa», «desacuerdo» como término.
- **En el código:** `ai_systems.provider_declared_level` (`prohibited`, `high`, `high_art63`, `limited`, `minimal`), `provider_disagreement_reason`, `provider_disagreement_notified_at`; `lib/ai-act/provider-classification.ts`.
- **Normativa:** AI Act, Art. 6.3.

### Cesar el uso
- **Definición:** tarea que se abre sola cuando un sistema de IA queda clasificado como práctica prohibida y no está Retirado: hay que cesar su uso y retirarlo, o rediseñarlo y volver a clasificarlo. Tiene prioridad crítica y se asigna al Responsable del sistema. Se completa sola al pasar el sistema a Retirado o si deja de ser una práctica prohibida.
- **No usar:** «tarea de baja», «desactivar».
- **En el código:** tarea con origen `cease_use`; `lib/ai-act/cease-use-server.ts`.
- **Normativa:** AI Act, Art. 5.

### Disparador de reevaluación
- **Definición:** hecho que obliga a revisar la evaluación de un sistema de IA. Hay seis: un **incidente grave** del sistema, un **cambio de supuestos AI Act** en su ficha, la **revisión de la evaluación de riesgos vencida**, la **actualización de las reglas de clasificación** y la **revisión anual de la FRIA** o **de la AISIA** (12 meses después de aprobarse). Cada uno pide reevaluar algo concreto: los dos primeros, la evaluación de riesgos y, si aplican y ya hay una aprobada, la FRIA y la AISIA; la revisión vencida, la evaluación de riesgos; las reglas actualizadas, la clasificación AI Act; la revisión anual, ese documento. Se cierra solo cuando se aprueba lo que pide después de producirse; el Administrador y el Responsable del SGAI pueden descartarlo con un motivo. Mientras esté abierto, el sistema no está **Vigente** ([recorrido del sistema](#recorrido-del-sistema)) y tiene una tarea **Reevaluar sistema**: una sola abierta por sistema, a la que se suman los disparadores nuevos, asignada al Responsable del sistema y que se completa al cerrarse todos.
- **No usar:** «alerta de reevaluación», «trigger».
- **En el código:** `fluxion.reevaluation_triggers` (`trigger_key` ∈ `incidente_grave`, `supuestos_aiact`, `revision_fmea`, `catalogo`, `revision_fria`, `revision_aisia`; `scope`; `state` ∈ `detectado`, `resuelto`, `descartado`); tarea con origen `reevaluation`; `lib/evaluation-status/reevaluation.ts`.

### Identificación biométrica remota en diferido
- **Definición:** uso de un sistema de IA de alto riesgo del Anexo III, punto 1.a, para identificar a personas a distancia a partir de datos biométricos ya captados, no en tiempo real. Se marca en la ficha del sistema cuando la organización es responsable del despliegue. Con la casilla marcada, cada año se crea la tarea del informe anual a las autoridades de vigilancia del mercado y de protección de datos, con fecha límite el 31 de diciembre del año al que se refiere. La obligación del Art. 26.10 se sugiere a todo sistema del punto 1.a como responsable del despliegue, esté o no marcada la casilla.
- **No usar:** «biometría en diferido» a secas, «reconocimiento facial» como término general.
- **En el código:** `ai_systems.post_remote_biometric_id`; tarea con origen `annual_report`; `lib/governance/biometric.ts`.
- **Normativa:** AI Act, Art. 26.10.

### Uso suspendido
- **Definición:** marca de un sistema de IA cuyo uso ha suspendido la organización, como responsable del despliegue, porque usarlo conforme a las instrucciones puede dar lugar a un riesgo. No es un estado: el sistema conserva el suyo (Producción, Piloto…). Tiene fecha, motivo y, si lo hay, el [incidente](#incidente) que la motiva. Exige [avisos a terceros](#aviso-a-terceros) al proveedor o distribuidor y a la autoridad de vigilancia del mercado. Se levanta con **Reanudar uso**, indicando por qué, y la suspensión queda en el historial del sistema. Solo puede haber una activa por sistema.
- **No usar:** «sistema suspendido» como estado, «bloqueo», «parada».
- **En el código:** `fluxion.system_use_suspensions` (activa mientras `resumed_at` es nulo).
- **Normativa:** AI Act, Art. 26.5.

### Aviso a terceros
- **Definición:** constancia de que la organización ha informado de una suspensión del uso o de un incidente al proveedor, al importador, al distribuidor o a la autoridad de vigilancia del mercado, con fecha y, si los hay, canal, referencia y evidencia. CompaaS IA no envía el aviso: registra que se hizo.
- **No usar:** «notificación» para los avisos al proveedor, al importador o al distribuidor (la notificación es a la autoridad, Art. 73), «comunicación».
- **En el código:** `fluxion.external_notices` (`recipient` ∈ `provider`, `importer`, `distributor`, `authority`; `suspension_id` o `incident_id`).
- **Normativa:** AI Act, Art. 26.5.

### Registro de logs
- **Definición:** declaración, para cada sistema de IA de alto riesgo en el que la organización es responsable del despliegue, de dónde se guardan los registros que el sistema genera automáticamente, quién los controla (la organización, el proveedor o ambos) y cuántos meses se conservan, con una evidencia y una verificación periódica. Si los controla la organización, deben conservarse al menos 6 meses: una cifra menor se puede guardar, pero avisa y no da por cumplida la obligación. La verificación vale 12 meses. Está **completo** con la ubicación, la conservación mínima (o a cargo del proveedor), la evidencia válida y la verificación vigente. Es declarativo: CompaaS IA no se conecta a las fuentes de los registros.
- **No usar:** «retención de logs» (la retención de Ajustes es la de los datos de CompaaS IA), «trazas» (son las de Coste y uso de IA).
- **En el código:** `fluxion.system_log_retention` (`controlled_by` ∈ `organization`, `provider`, `shared`); `lib/governance/logs.ts` (`LOG_MIN_MONTHS`, `LOG_VERIFY_MONTHS`).
- **Normativa:** AI Act, Art. 26.6.

### Datos de entrada
- **Definición:** declaración, para cada sistema de IA, de quién controla los datos con los que se alimenta (la organización, el proveedor o ambos), qué datos espera el sistema (tipo, formato, rangos, población o casos previstos) y, si los controla la organización, de dónde vienen y qué controles de calidad y representatividad se aplican. Se comprueba con [verificaciones de los datos de entrada](#verificación-de-los-datos-de-entrada) periódicas, cada 6 meses por defecto. Si solo los controla el proveedor, basta con declararlo. Es obligatoria en alto riesgo cuando la organización es responsable del despliegue y opcional en el resto.
- **No usar:** «dataset» (no se sube el conjunto de datos), «datos de entrenamiento» (son del proveedor, Art. 10).
- **En el código:** `fluxion.system_input_data`; `lib/governance/operation.ts` (`INPUT_DATA_VERIFY_MONTHS`).
- **Normativa:** AI Act, Art. 26.4.

### Verificación de los datos de entrada
- **Definición:** comprobación periódica de que los [datos de entrada](#datos-de-entrada) siguen siendo pertinentes y suficientemente representativos para la finalidad prevista. Lleva fecha, resultado (**Conforme**, **Con desviaciones** o **No conforme**), qué se ha comprobado, medidas adoptadas si no es conforme y, como evidencia, un **informe de calidad de datos de entrada** (informe de calidad o perfilado, o muestra anonimizada; nunca el dataset en bruto). Cuenta cuando su evidencia está validada. No se modifica una vez registrada.
- **No usar:** «auditoría de datos».
- **En el código:** `fluxion.system_operation_checks` con `kind = 'input_data'`; tipo de evidencia `EVT-TEC-06`.
- **Normativa:** AI Act, Art. 26.4.

### Plan de vigilancia del funcionamiento
- **Definición:** qué se vigila de un sistema de IA en uso: indicadores (por ejemplo, tasa de error, deriva, discordancia de la supervisión humana o uso fuera de la finalidad prevista), con su umbral y su fuente (manual, [señales](#señal-de-riesgo), telemetría o supervisión humana), la frecuencia de la [revisión del funcionamiento](#revisión-del-funcionamiento) (trimestral por defecto) y su responsable. Es obligatorio en alto riesgo cuando la organización es responsable del despliegue y opcional en el resto. Es distinto del [plan de vigilancia poscomercialización](#plan-de-vigilancia-poscomercialización), que es del proveedor.
- **No usar:** «plan de monitorización» a secas, «observabilidad» (es la vista de coste y uso).
- **En el código:** `fluxion.system_monitoring_plan` (`indicators`, `review_months`, `owner_profile_id`).
- **Normativa:** AI Act, Art. 26.5.

### Revisión del funcionamiento
- **Definición:** revisión periódica de un sistema de IA con su [plan de vigilancia del funcionamiento](#plan-de-vigilancia-del-funcionamiento). Cubre un periodo y lleva resultado (**Conforme**, **Con desviaciones** o **No conforme**), lo comprobado, las medidas adoptadas y evidencias (registro de monitorización). Guarda los datos de la aplicación del periodo: señales, decisiones de supervisión humana, telemetría, incidentes, suspensiones y avisos. Si el sistema puede presentar un riesgo, se suspende el uso y se avisa al proveedor, o se da parte de un incidente. No se modifica una vez registrada.
- **No usar:** «revisión periódica» (es la de las aceptaciones de riesgo), «auditoría».
- **En el código:** `fluxion.system_operation_checks` con `kind = 'monitoring'`.
- **Normativa:** AI Act, Art. 26.5.

**Condición de Vigente (B28):** donde son obligatorios, una verificación de los datos de entrada o una revisión del funcionamiento vencida quita la condición «Vigente» del [recorrido del sistema](#recorrido-del-sistema). Quince días antes del vencimiento se crea la tarea **Verificar los datos de entrada** o **Revisar el funcionamiento**.

### Señal de riesgo
- **Definición:** observación que un módulo o una integración envía a CompaaS IA sobre un sistema de IA (por ejemplo, un modelo promocionado o un presupuesto superado). Según su gravedad, queda en el historial, genera un aviso o crea una tarea.
- **No usar:** «señal» a secas, «evento», «alerta».
- **En el código:** `fluxion.signals`.

| Gravedad | Valor | Efecto |
|---|---|---|
| Informativa | `info` | Historial |
| Baja | `low` | Historial |
| Media | `medium` | Historial |
| Alta | `high` | Historial y aviso en la app |
| Crítica | `critical` | Historial, aviso en la app y tarea |

- > TODO: confirmar los nombres de negocio de las gravedades; en la interfaz no aparecen traducidos.

### Supervisión humana
- **Definición:** medición de cómo las personas usan las recomendaciones de un sistema de IA: si las aceptan, las modifican, las anulan o no las usan, y por qué. Una subida de las anulaciones (discordancia) indica posible deterioro o sesgo. Las decisiones llegan por la API de ingesta o se importan desde un CSV con las mismas columnas y comprobaciones; nunca con el contenido del caso.
- **No usar:** «HITL», «auditoría de discordancias», «human in the loop».
- **En el código:** `fluxion.hitl_decisions` (`decision` ∈ `accepted`, `modified`, `overridden`, `not_used`); `fluxion.hitl_reason_codes`; vista `/supervision`.
- **Normativa:** AI Act, Art. 14.

### Informe de supervisión humana
- **Definición:** PDF de un sistema de IA y un periodo con lo registrado en [Supervisión humana](#supervisión-humana): decisiones, concordancia con la IA, tiempo mediano, revisores (seudónimos), motivos de discordancia e indicios de sesgo de automatización. Se registra como evidencia válida del sistema, del tipo «Acta de supervisión humana». Se genera a demanda y se adjunta a cada [revisión del funcionamiento](#revisión-del-funcionamiento) del sistema si se supervisa por caso o por muestreo, o si hubo decisiones en el periodo.
- **No usar:** «informe HITL», «auditoría de discordancias».
- **En el código:** `lib/hitl/report-server.ts`; evidencia con la etiqueta `informe-supervision-humana` y el tipo `EVT-PRO-04`.
- **Normativa:** AI Act, Art. 14.

### Responsable de supervisión humana
- **Definición:** miembro designado en cada sistema de IA como la persona competente que puede intervenir en su funcionamiento o detenerlo. Puede tener un suplente. Es obligatorio en los sistemas de alto riesgo para enviar su evaluación de riesgos. Además de designarlo, su supervisión se documenta (ver [Supervisión documentada](#supervisión-documentada)).
- **No usar:** «supervisor del sistema», «operador humano».
- **En el código:** `ai_systems.human_oversight_owner_id` y `human_oversight_backup_id` (`profiles.id`).
- **Normativa:** AI Act, Art. 14 y Art. 26.2.

### Supervisión documentada
- **Definición:** constancia de que la supervisión humana de un sistema de IA está encomendada a una persona capaz de ejercerla. Está **completa** cuando el responsable de supervisión humana tiene anotada su competencia para supervisar ese sistema, tiene confirmada la autoridad para no usar, anular o revertir la salida y detener el sistema, tiene una [formación](#formación) válida (alfabetización en IA o supervisión de ese sistema), y el sistema tiene descritas sus **medidas de vigilancia** (qué se revisa, cuándo y cómo se interviene). Junto a ellas se indica la [modalidad de supervisión](#modalidad-de-supervisión), que no cuenta para completarla. El suplente se documenta igual, pero no cuenta. La documentación va con la persona: si cambia el responsable, la del anterior se conserva. No es la [Supervisión humana](#supervisión-humana), que mide cómo se usan las recomendaciones del sistema.
- **No usar:** «supervisión acreditada», «supervisión validada».
- **En el código:** `fluxion.system_oversight_documentation` (`competence`, `authority_confirmed`, `authority_notes`; clave `ai_system_id` + `profile_id`); `ai_systems.oversight_measures`; `lib/governance/oversight.ts` (`oversightDocumentation`).
- **Normativa:** AI Act, Art. 26.2 y Art. 14.4.

### Modalidad de supervisión
- **Definición:** cómo se supervisa un sistema de IA, indicada en su [supervisión documentada](#supervisión-documentada): **Por caso** (una persona revisa cada resultado antes de que surta efecto y cada decisión se registra en [Supervisión humana](#supervisión-humana)), **Por muestreo** (se revisa periódicamente una muestra y las revisiones se registran igual) o **Solo vigilancia del funcionamiento** (sin revisión caso a caso; se supervisa con el [plan de vigilancia del funcionamiento](#plan-de-vigilancia-del-funcionamiento)). Los sistemas por caso sin decisiones registradas en 30 días se avisan en Supervisión humana.
- **No usar:** «tipo de HITL», «nivel de intervención».
- **En el código:** `ai_systems.oversight_review_mode` ∈ `per_case`, `sampling`, `monitoring_only`; `lib/hitl/review-mode.ts`.
- **Normativa:** AI Act, Art. 14.

### Plan de vigilancia poscomercialización
- **Definición:** documento del expediente en el que el proveedor de un sistema de IA de alto riesgo establece cómo recopila, documenta y analiza de forma activa y sistemática los datos del funcionamiento del sistema durante toda su vida útil, también los que facilitan los responsables del despliegue, y qué hace con los resultados (gestión de riesgos, acciones correctoras, notificación de incidentes graves). Forma parte de la documentación técnica. Solo lo redacta la organización cuando es proveedora de un sistema de alto riesgo; el responsable del despliegue vigila el funcionamiento e informa al proveedor (Art. 26.5). Aprobado, la obligación del Art. 72 propone «Resuelta». No es el módulo [Supervisión post-comercialización](#supervisión-post-comercialización).
- **No usar:** «plan de monitorización», «PMM».
- **En el código:** plantilla del expediente `post_market_plan`.
- **Normativa:** AI Act, Art. 72 y Anexo IV, punto 9.

### Supervisión post-comercialización
- **Definición:** módulo que agrupa la vigilancia de los sistemas de IA en producción. Hoy contiene la Supervisión humana y, en el futuro, la deriva y la equidad.
- **No usar:** «monitorización».
- **Normativa:** AI Act, Art. 72.
- > TODO: confirmar el nombre. El texto oficial en español del AI Act (Art. 72) usa «vigilancia poscomercialización». Se recomienda adoptarlo para no chocar con «supervisión humana» (Art. 14).

### Coste y uso de IA (FinOps)
- **Definición:** módulo que mide el coste, el volumen y la latencia de las llamadas a modelos de IA de la organización a partir de sus trazas, sin guardar el contenido de prompts ni respuestas.
- **Término admitido:** «Uso y coste», que es el nombre de la pantalla en **Operación › Uso y coste**. «Coste y uso de IA» sigue siendo el nombre del módulo.
- **No usar:** «Observabilidad», «Telemetría» (nombres técnicos del servicio).
- **En el código:** módulo `telemetry`; `telemetry.llm_spans`, `telemetry.rollup_daily`; vista `/observabilidad`.

### Tarifa de modelo
- **Definición:** precio por token de un modelo de IA, con fecha de vigencia, que se usa para calcular el coste. Puede ser del catálogo de CompaaS IA o propia de la organización.
- **No usar:** «precio».
- **En el código:** `telemetry.model_prices`.

### Presupuesto de IA
- **Definición:** límite de gasto mensual en IA para la organización o para un sistema, con umbrales de aviso.
- **No usar:** «cuota», «límite de gasto».
- **En el código:** `telemetry.cost_budgets`, `telemetry.cost_budget_alerts`.

### Tarea
- **Definición:** trabajo asignado a una persona, con estado, prioridad y fecha. Puede crearse a mano o surgir de una acción de tratamiento, una brecha, una evaluación, una señal de riesgo crítica o un incidente.
- **No usar:** «ticket», «to-do».
- **En el código:** `fluxion.tasks` (`status` ∈ `todo`, `in_progress`, `blocked`, `in_review`, `done`, `cancelled`; `source_type`).

### Mi trabajo
- **Definición:** [área](#área) que reúne lo que depende de cada persona: sus tareas, sus aprobaciones pendientes y los pasos de los recorridos que le toca completar.
- **No usar:** «bandeja de entrada», «pendientes».
- **En el código:** área `trabajo` en `lib/navigation/areas.ts`; vistas `/tareas` y `/aprobaciones`.

### Aviso en la app
- **Definición:** notificación que una persona recibe dentro de CompaaS IA (campana de la barra superior).
- **No usar:** «notificación push», «alerta».
- **En el código:** `fluxion.notifications`.

### Aviso a Slack/Teams
- **Definición:** mensaje que CompaaS IA envía a un canal de Slack o Microsoft Teams de la organización cuando ocurre un evento configurado (por ejemplo, el plazo de un incidente).
- **No usar:** «canal de aviso» como nombre de la funcionalidad, «notificación».
- **En el código:** `fluxion.notification_channels`, `fluxion.channel_deliveries`; `lib/channels/send.ts`.

### Integración saliente (webhook)
- **Definición:** envío automático y firmado de eventos de CompaaS IA (por ejemplo, una aprobación o una tarea completada) a un sistema externo de la organización.
- **No usar:** «outbox», «callback».
- **En el código:** `fluxion.webhooks`, `fluxion.outbox_events`, `fluxion.outbox_deliveries`; `lib/outbox/*`.

### Clave API
- **Definición:** credencial (prefijo `flx_`) con la que un módulo o un sistema externo envía datos a CompaaS IA. Tiene permisos acotados (scopes) y puede revocarse.
- **No usar:** «token», «API key».
- **En el código:** `fluxion.api_keys`; `lib/auth/scopes.ts`.

---

## 7. Organización, acceso y producto

### Organización
- **Definición:** cliente de CompaaS IA. Todos sus datos están aislados de los de otras organizaciones.
- **No usar:** «tenant», «empresa», «cuenta».
- **En el código:** `fluxion.organizations`; `organization_id` en todas las tablas de datos de cliente.

### Miembro
- **Definición:** persona que pertenece a una organización con uno o varios roles.
- **No usar:** «usuario» cuando se habla de la pertenencia a la organización (usuario es la cuenta de acceso), «empleado».
- **En el código:** `fluxion.profiles`.

### Formación
- **Definición:** formación que ha recibido un miembro, registrada en su ficha de Usuarios con su fecha de realización y, si la tiene, de caducidad. Es de dos tipos: [alfabetización en IA](#alfabetización-en-ia) o supervisión de un sistema de IA concreto. La acredita un registro de formación de la biblioteca de evidencias. La registran la propia persona, el Administrador o el Responsable del SGAI.

| Estado | Valor | Significado |
|---|---|---|
| Válida | `valida` | No ha caducado y su registro de formación está validado |
| Caducada | `caducada` | Ha pasado su fecha de caducidad |
| Sin acreditar | `sin_acreditar` | No tiene registro de formación o aún no está validado |

- **No usar:** «certificación», «curso» como término general.
- **En el código:** `fluxion.member_trainings` (`kind` ∈ `ai_literacy`, `system_oversight`); el estado se calcula en `lib/governance/oversight.ts` (`trainingStatus`), no se guarda. El registro de formación es el tipo de evidencia EVT-PRO-02.
- **Normativa:** AI Act, Art. 4 y Art. 26.2.

### Alfabetización en IA
- **Definición:** nivel suficiente de conocimientos sobre IA del personal que usa o supervisa sistemas de IA, que la organización debe garantizar. Se acredita con una [formación](#formación) de ese tipo. Usuarios muestra qué miembros activos la tienen válida y cuántos son, como indicador: no bloquea nada.
- **No usar:** «AI literacy», «cultura de IA».
- **En el código:** `member_trainings.kind` = `ai_literacy`; `lib/governance/oversight.ts` (`hasValidLiteracy`).
- **Normativa:** AI Act, Art. 4.

### Rol
- **Definición:** perfil de permisos de un miembro dentro de su organización. Un miembro puede tener varios roles, y sus permisos son la suma de todos. Puede haber varios Administradores, y la organización conserva siempre al menos uno. DPO y Responsable del SGAI no pueden recaer en la misma persona (RGPD, Art. 38.6).
- **No usar:** «perfil», «permiso».
- **En el código:** enum `fluxion.org_role`; `profiles.roles` (todos los roles) y `profiles.role` (el principal, el primero de la lista).

| Término | Valor |
|---|---|
| Administrador | `org_admin` |
| Responsable del SGAI | `sgai_manager` |
| CAIO | `caio` |
| DPO | `dpo` |
| Responsable del sistema | `system_owner` |
| Analista de riesgos | `risk_analyst` |
| Analista de cumplimiento | `compliance_analyst` |
| Directivo | `executive` |
| Auditor | `auditor` |
| Lector | `viewer` |

- El Auditor nunca decide en los flujos de aprobación, ni por delegación: audita lo aprobado (DP-01).

### Administración de la plataforma
- **Definición:** equipo de CompaaS IA que mantiene el catálogo estándar de CompaaS IA. No es un rol de la organización: es el único que modifica los catálogos de **Datos** (crear, editar, borrar, y retirar o recuperar obligaciones), que hoy comparten todas las organizaciones.
- **No usar:** «superadministrador», «administrador» a secas (es el rol de la organización).
- **En el código:** `profiles.platform_role` = `platform_admin` (enum `fluxion.platform_role`); `lib/auth/platform.ts` (`requirePlatformAdmin`). El valor `partner` no tiene uso.

### Función de gobierno
- **Definición:** función del modelo de gobierno de la IA que interviene en el circuito de aprobación sin ser un rol de permisos. La persona designada conserva su rol y además ocupa la función. Hay una persona por función.

| Término | Valor | Papel |
|---|---|---|
| Seguridad de la información (CISO) | `ciso` | Valida los controles de seguridad del plan de tratamiento |
| Legal | `legal` | Revisa la clasificación AI Act y las excepciones del Art. 6.3 |
| Riesgos corporativos | `corporate_risk` | Forma parte del Comité de Riesgos de IA |
| Responsable del tratamiento | `data_controller` | Prepara y aprueba la DPIA, con el dictamen del DPO. No puede ser el DPO |
| Función de calidad | `quality` | Aprueba la documentación técnica (Anexo IV) si la organización es proveedora |

- **No usar:** «rol» para estas funciones, «cargo».
- **En el código:** `fluxion.governance_designations` (enum `governance_function`).

### Área
- **Definición:** cada una de las ocho entradas del menú de CompaaS IA: **Inicio**, **Sistemas de IA**, **Riesgos y tratamiento**, **ISO 42001**, **Evidencias**, **Mi trabajo**, **Operación** y **Administración**. Organiza las pantallas; no depende de lo que se contrata.
- **No usar:** «módulo» (es una unidad contratable), «sección», «apartado».
- **En el código:** `AREAS` y `ROUTES` en `lib/navigation/areas.ts`.

### Core
- **Definición:** funcionalidades incluidas siempre, en todos los planes y sin contratar nada aparte.
- **No usar:** «básico», «estándar».
- **En el código:** todo lo que no figura en `lib/modules/registry.ts`.

### Módulo
- **Definición:** capacidad que se contrata aparte y se activa por organización (por ejemplo, Coste y uso de IA). Puede estar activo, desactivado o en prueba.
- **No usar:** «add-on», «extensión», «plugin».
- **En el código:** `lib/modules/registry.ts`; `fluxion.organization_modules` (`status` ∈ `enabled`, `disabled`, `trial`).

### Plan
- **Definición:** modalidad de contratación de CompaaS IA.
- **No usar:** «licencia», «suscripción».
- **En el código:** `organizations.plan` (`starter` por defecto).
- > **Pendiente de definir.** Contenido y precio de cada plan.

### Catálogo de tablas básicas
- **Definición:** conjunto de datos de referencia con que trabaja CompaaS IA: modos de fallo, controles, tipos de evidencia, obligaciones, sus relaciones y el grafo causal. Lo mantiene el administrador de cada organización. Las organizaciones parten de una copia del catálogo estándar de CompaaS IA y reciben como oferta sus actualizaciones.
- **No usar:** «Base de datos», «datos maestros», «Catálogo metodológico» (nombre anterior).
- **En el código:** esquema `compliance`; vistas `/datos/*`.
- > **Pendiente de implementar.** Hoy el catálogo es único y lo comparten todas las organizaciones (`_inventario.md` §14.1). Mientras no exista la copia por organización, solo lo modifica la administración de la plataforma; el resto de miembros lo consulta.
- > TODO: confirmar el nombre definitivo. El inventario usa «Catálogo metodológico» (§9, decisión 20) y «Catálogo de tablas básicas» (§13.2, §14.1).

### Catálogo estándar de CompaaS IA
- **Definición:** versión de referencia del catálogo de tablas básicas que mantiene el equipo de CompaaS IA (la administración de la plataforma) y de la que parte cada organización nueva.
- **No usar:** «semilla», «plantilla base».
- **En el código:** `supabase/migrations/00000000000005_seed_compliance.sql` y migraciones posteriores que lo amplían.

### Asistente SGAI
- **Definición:** asistente conversacional de CompaaS IA que responde preguntas sobre el SGAI y los sistemas de la organización, apoyándose en el corpus normativo.
- **No usar:** «Agente 4», «chatbot», «copiloto».
- **En el código:** `services/agents/fluxion_agents/routes/assistant.py`; `components/assistant/*`.

### Asistente de clasificación AI Act
- **Definición:** función de IA que propone el nivel de riesgo AI Act de un sistema y su justificación, que una persona confirma.
- **No usar:** «Agente 1», «clasificador».
- **En el código:** `services/agents/fluxion_agents/routes/classification.py` (`/api/v1/systems/{id}/reclassify/ai`, ruta web `reclassify-ai`). Recibe la clasificación del motor como referencia.

### Generador de documentos
- **Definición:** función de IA prevista para redactar automáticamente los documentos regulatorios.
- **No usar:** «Agente 3».
- > **Pendiente de implementar.** Hoy los documentos los redacta una persona sobre las plantillas (`_inventario.md` §12, punto 60).

### Corpus normativo
- **Definición:** conjunto de textos normativos y guías (AI Act, MDR, IVDR, DORA, ISO/IEC 42001, RGPD, ENS, guías de la AESIA) en que se apoyan los asistentes de IA para fundamentar sus respuestas.
- **No usar:** «RAG» (es la técnica, no el contenido), «base de conocimiento».
- **En el código:** esquema `rag`; `recursos/baseline/rag_corpus.manifest.json`.
