---
id: NEG-PLAN-TRATAMIENTO
titulo: Plan de tratamiento
tipo: negocio
modulo: plan-de-tratamiento
audiencia: comercial
version: 0.1
fuente:
  - apps/web/lib/fmea/treatment-plan.ts
  - apps/web/lib/fmea/treatment-plan-snapshots.ts
  - apps/web/lib/treatment-plans/data.ts
  - apps/web/app/(app)/inventario/[id]/fmea/[evaluationId]/plan/actions.ts
  - apps/web/app/(app)/inventario/[id]/fmea/[evaluationId]/evaluar/actions.ts
  - apps/web/app/(app)/planes/page.tsx
  - apps/web/app/(app)/planes/pending-reviews-list.tsx
  - apps/web/app/api/cron/review-reminders/route.ts
  - apps/web/lib/fmea/lifecycle-rules.ts
  - supabase/migrations/00000000000001_schema.sql
  - supabase/migrations/20261020100000_fmea_ciclo_evaluacion.sql
  - docs/producto/plan-de-accion.md
  - supabase/migrations/20261021120000_evidencias_biblioteca_unica.sql
  - apps/web/lib/soa/annex-comparison.ts
---

# Plan de tratamiento

El [plan de tratamiento](../glosario.md#plan-de-tratamiento) recoge qué decide hacer la organización con
cada [modo de fallo](../glosario.md#modo-de-fallo) que requiere atención tras el análisis: mitigarlo,
aceptarlo, transferirlo, evitarlo o posponerlo. Para cada uno fija un responsable, un plazo y, cuando
procede, un [control](../glosario.md#control) y su [evidencia](../glosario.md#evidencia).

## Propósito

Convertir la evaluación de riesgos en un compromiso de acción aprobado, con responsables y fechas, y
seguir su ejecución hasta reducir el riesgo a un nivel aceptado. Forma parte del [Core](../glosario.md#core).

## Problema que resuelve

Evaluar el riesgo no basta: el AI Act y la ISO/IEC 42001 piden adoptar medidas, que alguien con
autoridad acepte el riesgo residual y que se pueda demostrar. Sin una herramienta, las decisiones de
tratamiento quedan en actas sueltas y no se sabe si se ejecutaron. El plan de tratamiento de CompaaS IA
aporta:

- **Una decisión por riesgo:** cada modo con severidad alta tiene su
  [acción de tratamiento](../glosario.md#acción-de-tratamiento), con reglas que impiden decisiones sin
  justificar.
- **Aprobación proporcional:** el [nivel de aprobación](../glosario.md#nivel-de-aprobación) depende de la
  [zona de riesgo](../glosario.md#zona-de-riesgo) del sistema.
- **Ejecución:** las acciones se vinculan a [tareas](../glosario.md#tarea), a controles y
  evidencias, y el plan muestra el progreso y la zona que se alcanzará al completarlo.
- **Seguimiento en el tiempo:** lo aceptado o pospuesto se revisa periódicamente.
- **Trazabilidad:** cada cambio de las acciones y cada cambio de estado del plan quedan registrados.

## Roles

| Rol | Responsabilidad |
|---|---|
| Analista de riesgos | Prepara el plan y decide la opción de tratamiento de cada modo |
| Responsable del sistema | Ejecuta las acciones, implanta los controles y aporta las evidencias |
| Aprobador del plan | Aprueba o rechaza el plan. CompaaS IA lo asigna al crearlo según el nivel de aprobación |
| Responsable de cada acción | Ejecuta su acción dentro del plazo |
| Auditor | Consulta el plan, su aprobación y su historial |

> **Pendiente de definir.** Qué rol aprueba en cada nivel de aprobación y qué roles pueden editar el plan.

## Flujo de trabajo

```mermaid
stateDiagram-v2
  [*] --> Borrador: envío del FMEA
  Borrador --> En_revisión: enviar a aprobación
  En_revisión --> Aprobado: aprobar
  En_revisión --> Borrador: rechazar
  Aprobado --> En_ejecución: quedan acciones abiertas
  Aprobado --> Cerrado: ninguna acción abierta
  En_ejecución --> Cerrado: última acción cerrada
  Cerrado --> En_ejecución: una acción se reabre
  En_ejecución --> Sustituido: nueva versión aprobada
```

El plan y el [análisis de modos de fallo](analisis-modos-de-fallo.md) forman una sola evaluación de
riesgos: al aprobarse el plan, la evaluación queda aprobada y vigente. Si la evaluación no tiene modos que
tratar, el plan se envía igualmente a aprobación, sin acciones, y se cierra al aprobarse.

1. **Creación.** Al enviar el [análisis de modos de fallo](analisis-modos-de-fallo.md) a revisión,
   CompaaS IA crea el plan en borrador con una acción por cada modo de severidad actual 7 o más, o que
   pasó por segunda revisión. Si se corrige la evaluación tras un rechazo, el plan se ajusta al
   reenviarla. El plan registra:
   - la zona de partida;
   - el [suelo AI Act](../glosario.md#suelo-ai-act);
   - el nivel de aprobación, que decide quién lo aprueba;
   - un plazo según la zona: 30, 90, 180 o 365 días.
2. **Decisión por acción.** Para cada modo se elige una [opción de tratamiento](../glosario.md#opción-de-tratamiento):

   | Opción | Reglas |
   |---|---|
   | Mitigar | Se asocia un control, del catálogo o nuevo, y una severidad residual objetivo menor que la actual |
   | Aceptar | Justificación de al menos 100 caracteres y fecha de revisión obligatoria. No se permite con severidad 9 |
   | Transferir | Justificación de al menos 50 caracteres |
   | Evitar | Justificación de al menos 50 caracteres |
   | Posponer con revisión | Justificación de al menos 50 caracteres; de al menos 100 si el aplazamiento supera 90 días |

   Cada acción tiene responsable y fecha límite. Se pueden asignar, fechar o cambiar de opción varias
   acciones a la vez.
3. **Zona objetivo.** Con las severidades residuales objetivo de las mitigaciones, CompaaS IA calcula la
   zona que alcanzará el sistema al completar el plan. Nunca queda por debajo del suelo AI Act.
4. **Comparación con el anexo A.** El plan muestra qué controles aplicables de la
   [Declaración de Aplicabilidad](declaracion-aplicabilidad.md) están implantados, previstos o sin cubrir, y
   permite escribir una conclusión. Un control propio puede indicar a qué controles del anexo A equivale.
5. **Envío a aprobación.** El plan solo se puede enviar cuando todas las acciones están decididas y
   completas. Que falte algún control del anexo A se avisa, pero no lo impide. La comparación queda guardada
   en el historial.
6. **Aprobación.** El plan se aprueba siempre en los [Flujos de aprobación](../glosario.md#flujos-de-aprobación),
   con la política de su nivel: por defecto, el Responsable del SGAI en el nivel 1, el Comité de Riesgos de
   IA en el nivel 2 y la Revisión por la Dirección en el nivel 3, con la consulta al CISO si el plan tiene
   controles de seguridad. Si se rechaza, vuelve al autor con el motivo. El acta se genera sola. Cada transición guarda una
   [instantánea](../glosario.md#instantánea) del plan. La aprobación del plan aprueba también las
   aceptaciones de riesgo que contiene.
7. **Ejecución.**
   - Cada acción, salvo las aceptadas, tiene su tarea. Cuando la tarea se completa, la acción se cierra.
   - El plan está en ejecución mientras quede alguna acción abierta y se cierra solo cuando no queda
     ninguna.

   - En las mitigaciones se implanta el control, se adjunta la evidencia y se registra la severidad
     residual alcanzada. La evidencia se guarda en la [Biblioteca de evidencias](biblioteca-evidencias.md)
     y se revisa en los [flujos de aprobación](flujos-de-aprobacion.md). La severidad residual solo cuenta
     para la zona del sistema cuando la evidencia está aprobada; hasta entonces, la acción queda pendiente
     de evidencia.
   - El plan muestra el progreso, las advertencias (por ejemplo, plazos vencidos) y su historial.
8. **[Revisión periódica](../glosario.md#revisión-periódica).**
   - Las acciones aceptadas o pospuestas se revisan con la frecuencia que marca la zona.
   - Cada lunes, CompaaS IA avisa a cada responsable de las revisiones que vencen en los próximos 30 días
     o ya vencidas.
   - Un aviso en la parte superior de la aplicación recuerda las revisiones atrasadas.
9. **Nueva versión.** Cuando se aprueba una nueva versión de la evaluación, el plan anterior queda
   sustituido y sus acciones pendientes se cancelan: lo que siga haciendo falta está en el plan nuevo.
10. **Vista de conjunto.** La vista **Planes de tratamiento** reúne todos los planes de la
   organización. **Revisiones pendientes** agrupa las acciones que toca revisar.

> **Pendiente de implementar.**
> - Aviso al aprobador cuando se escala una revisión de aceptación.
> - Integración completa del plan en Flujos de aprobación, para que la aprobación del plan siga siempre
>   ese circuito.

## Relación normativa

| Norma | Referencia | Qué cubre |
|---|---|---|
| AI Act | Art. 9.2.d | Adopción de medidas de gestión de riesgos adecuadas y específicas |
| AI Act | Art. 9.5 | Riesgo residual juzgado aceptable y aprobado |
| AI Act | Art. 9.2 | Gestión de riesgos como proceso iterativo: revisión periódica de lo aceptado o pospuesto |
| ISO/IEC 42001 | §6.1.3 | Tratamiento de riesgos de la IA: selección de opciones y controles, y comparación con el anexo A |
| ISO/IEC 42001 | §8.3 | Implantación del plan de tratamiento de riesgos de la IA |

## Módulos relacionados

- **[Análisis de modos de fallo (FMEA)](analisis-modos-de-fallo.md):** origen de las acciones del plan.
- **[Flujos de aprobación](../glosario.md#flujos-de-aprobación):** circuito de aprobación del plan.
- **[Tareas](../glosario.md#tarea):** ejecución de las acciones.
- **[Biblioteca de evidencias](biblioteca-evidencias.md):** evidencias de los controles implantados.
- **[Análisis de brechas](brechas.md):** muestra los controles sin implantar.
- **Evaluación de impacto (AISIA)** (módulo): su sección de acciones de tratamiento se alimenta del
  plan.
- **Actas y paquetes de auditoría** (módulo): acta de la aprobación.
- **Vistas:** Plan de tratamiento, Planes de tratamiento, Revisiones pendientes (documentos
  funcionales pendientes). **Técnico:** [modelo-datos.md](../tecnica/modelo-datos.md#riesgo-y-tratamiento).
