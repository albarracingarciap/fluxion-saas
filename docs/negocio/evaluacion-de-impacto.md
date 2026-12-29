---
id: NEG-IMPACTO
titulo: Evaluación de impacto
tipo: negocio
modulo: evaluacion-de-impacto
audiencia: comercial
version: 0.2
fuente:
  - apps/web/lib/documents/derive-aisia.ts
  - supabase/migrations/20261027120000_expediente_plantilla_aisia.sql
  - supabase/migrations/20261027130000_aisia_al_expediente.sql
  - apps/web/app/(app)/inventario/[id]/riesgos-negocio/actions.ts
  - apps/web/app/(app)/inventario/[id]/riesgos-negocio/riesgos-client.tsx
  - apps/web/app/(app)/cuestionario-preliminar/actions.ts
  - apps/web/app/(app)/cuestionario-preliminar/questionnaire-form.tsx
  - apps/web/lib/preliminary-questionnaire/schema.ts
  - apps/web/lib/preliminary-questionnaire/to-aiact.ts
  - apps/web/app/(app)/cuestionario-preliminar/classification-panel.tsx
  - apps/web/app/(app)/cuestionario-preliminar/list-client.tsx
  - apps/web/app/(app)/plantillas/soa-iso42001/actions.ts
  - supabase/migrations/20260913090000_registro_riesgos_negocio.sql
  - supabase/migrations/20260915090000_cuestionario_preliminar.sql
  - supabase/migrations/20261022100000_cuestionario_clasificacion.sql
  - supabase/migrations/20261022110000_cuestionario_vinculo.sql
  - apps/web/lib/preliminary-questionnaire/to-wizard.ts
  - apps/web/app/(app)/inventario/nuevo/page.tsx
  - apps/web/app/(app)/inventario/nuevo/actions.ts
  - supabase/migrations/20261020150100_aprobaciones_politicas_defecto.sql
  - supabase/migrations/20261021110000_aprobaciones_resto_solo_circuito.sql
  - docs/modulos/aisia-auditoria.md
---

# Evaluación de impacto

[Evaluación de impacto](../glosario.md#evaluación-de-impacto) es un módulo con tres herramientas:
- la [evaluación de impacto del sistema de IA (AISIA)](../glosario.md#evaluación-de-impacto-del-sistema-de-ia-aisia),
  que mide las consecuencias de un sistema sobre personas y sociedad;
- el registro de [riesgos de negocio](../glosario.md#riesgo-de-negocio), para los riesgos que afectan a
  la viabilidad del sistema y no al cumplimiento;
- el [cuestionario preliminar](../glosario.md#cuestionario-preliminar), que recoge información antes de
  dar de alta un sistema.

## Propósito

Completar la evaluación de riesgos regulatoria con una mirada sobre el impacto en las personas, sobre
el valor de negocio y sobre la información previa al alta. La AISIA es además la base de la
[Declaración de Aplicabilidad ISO 42001](declaracion-aplicabilidad.md). Es un [módulo](../glosario.md#módulo)
contratable.

## Problema que resuelve

- **Impacto en personas y sociedad:** ISO/IEC 42001 exige evaluar las consecuencias de los sistemas de
  IA sobre individuos, grupos y sociedad. La AISIA lo estructura en seis secciones y reutiliza lo ya
  hecho en el análisis de modos de fallo y en el plan de tratamiento.
- **Riesgos que no son de cumplimiento:** un sistema puede cumplir el Reglamento y fracasar porque nadie
  presupuestó su infraestructura. Esos riesgos no caben en la escala del análisis de modos de fallo,
  donde un sobrecoste competiría con un daño a personas. El registro de riesgos de negocio los mide con
  probabilidad e impacto, sin el rigor ni la aprobación que exige lo regulatorio.
- **Información antes del alta:** antes de registrar un proyecto con IA conviene saber si trata datos
  personales, de quién es el sistema y para qué se usará. El cuestionario preliminar recoge esa
  información de forma ordenada.

## Roles

| Rol | Responsabilidad |
|---|---|
| Responsable del sistema | Completa la AISIA, el registro de riesgos de negocio y el cuestionario de sus proyectos |
| DPO | Interviene en la sección de datos de la AISIA y en el estado de la DPIA; emite dictamen antes de que se apruebe |
| Comité de IA | Aprueba o rechaza la AISIA en los [Flujos de aprobación](flujos-de-aprobacion.md) |
| Directivo | Consulta los riesgos de negocio |
| Auditor | Consulta las AISIA aprobadas |

Quien prepara la AISIA no la aprueba: ni quien la creó ni quien la envió pueden decidirla.

## Flujo de trabajo

### Evaluación de impacto del sistema de IA (AISIA)

La AISIA es un documento más del [expediente documental](documentacion-del-sistema.md) del sistema, con
su ciclo, su aprobación, su PDF y su evidencia.

```mermaid
stateDiagram-v2
  [*] --> Borrador
  Borrador --> En_revisión: enviar
  En_revisión --> Aprobada: aprobar (Flujos de aprobación)
  En_revisión --> Borrador: rechazar con motivo o volver a borrador
  Aprobada --> Sustituida: nueva versión
```

1. **Inicio.** Se abre desde la ficha del sistema. Hay una AISIA viva por sistema.
2. **Apartados.** Seis secciones. Lo que CompaaS IA ya sabe se rellena solo y se mantiene al día; el resto lo
   redacta la organización:

   | Sección | Se rellena con | Se redacta |
   |---|---|---|
   | S1 · Descripción del sistema | La ficha del sistema | Contexto de despliegue y tecnología |
   | S2 · Datos | La ficha del sistema | Fuentes y calidad de los datos |
   | S3 · Riesgos | El [análisis de modos de fallo](analisis-modos-de-fallo.md) vigente: zona y modos más graves | Resumen y riesgos adicionales |
   | S4 · Tratamiento | El [plan de tratamiento](plan-de-tratamiento.md) vigente | Riesgo residual y seguimiento |
   | S5 · Impacto en las personas | Si afecta a personas, colectivos vulnerables o menores, según la ficha | Derechos afectados, gravedad y probabilidad, salvaguardas |
   | S6 · Impacto social | — | Impacto social y sesgo, medio ambiente, consulta a partes interesadas y conclusión |

   Conviene hacer la AISIA después del análisis de modos de fallo y del plan de tratamiento: si no existen,
   S3 y S4 quedan como huecos y el documento no se puede enviar.
3. **Envío y decisión.** La decisión se toma siempre en los
   [Flujos de aprobación](flujos-de-aprobacion.md). Por defecto, el DPO emite su dictamen y el Comité de IA
   la aprueba o la rechaza con un motivo. Una AISIA aprobada se actualiza abriendo una versión nueva; las
   anteriores se conservan.
4. **Uso posterior.** Las AISIA aprobadas cumplen los controles A.5.2 a A.5.5 de la Declaración de
   Aplicabilidad ISO 42001 y alimentan su propuesta de aplicabilidad.

Las AISIA hechas con el asistente anterior se trasladaron al expediente: la aprobada como documento
aprobado y el resto como borrador, con todo lo que se había redactado.

### Riesgos de negocio

1. Para cada sistema se registran los riesgos de negocio (por ejemplo, de retorno de la inversión o
   técnicos con impacto económico), con:
   - probabilidad e impacto, de 1 a 5;
   - la exposición, que CompaaS IA calcula como su producto.
2. Se decide una respuesta: mitigar, aceptar, transferir o evitar. Aceptar exige una justificación.
3. No requiere aprobación ni forma parte de la documentación regulatoria.

> TODO: confirmar el responsable de cada riesgo de negocio. El dato existe, pero hoy no se puede asignar.

### Cuestionario preliminar

1. Antes de dar de alta un sistema, se completa un cuestionario de siete secciones:
   - proyecto;
   - información básica;
   - sistema de IA;
   - finalidad prevista;
   - datos e información;
   - forma de utilización;
   - posición en la cadena de valor.
2. La finalidad prevista recoge los [supuestos AI Act](../glosario.md#supuestos-ai-act) del sistema:
   prácticas prohibidas y sus excepciones, productos regulados (Anexo I), ámbitos de alto riesgo
   (Anexo III) y la excepción del Art. 6.3, obligaciones de transparencia y relación con modelos de IA de
   uso general. Cada bloque se responde de forma explícita, con una opción «Ninguno» cuando no aplica: una
   pregunta sin responder no equivale a «no».
3. Mientras se rellena, CompaaS IA muestra en todas las secciones una **clasificación preliminar**: nivel de
   riesgo o ámbito, fundamento, avisos, roles en la cadena de valor y obligaciones sugeridas. La calcula
   el mismo motor de clasificación que el alta del sistema. Es una propuesta: la
   [clasificación AI Act](../glosario.md#clasificación-ai-act) del sistema se fija al darlo de alta.
4. Se guarda como borrador hasta completarlo. Para completarlo, CompaaS IA exige los campos obligatorios y
   que no haya respuestas contradictorias (por ejemplo, indicar que no se usa IA y marcar supuestos). Al
   completarlo, guarda la clasificación preliminar.
5. Los cuestionarios se listan, con su clasificación preliminar, y se pueden retomar desde el panel
   principal.
6. Un cuestionario completado se da de alta en el
   [inventario de sistemas de IA](../glosario.md#inventario-de-sistemas-de-ia) con **Dar de alta en el
   inventario**. El alta se abre con las respuestas ya rellenas (nombre, descripción, uso previsto, tipo
   de resultado, origen del sistema, roles, responsable…) y con los supuestos AI Act del cuestionario. La
   persona revisa y completa los datos y registra el sistema. Si la clasificación del alta difiere de la
   preliminar, CompaaS IA lo indica, y el historial del sistema guarda las dos.
7. Al registrar el sistema, el cuestionario queda vinculado a él y pasa a ser de solo lectura: los cambios
   se hacen en la ficha del sistema, que enlaza con su cuestionario de origen. Cada cuestionario da lugar a
   un solo sistema. Si se elimina el sistema, el cuestionario vuelve a ser editable.

> **Pendiente de implementar.**
> - Propuesta de contenido por IA para las secciones de la AISIA.
> - Acceso condicionado a la activación del módulo. Hoy AISIA, riesgos de negocio y cuestionario
>   preliminar están disponibles para todas las organizaciones.

> TODO: confirmar el destinatario del cuestionario preliminar. Sus preguntas (cliente, empresa del
> grupo, autorización del cliente para usar IA) parecen pensadas para una organización que presta
> servicios a terceros.

## Relación normativa

| Norma | Referencia | Qué cubre |
|---|---|---|
| AI Act | Art. 5, Art. 6 y Anexos I y III, Art. 50 | Supuestos que recoge el cuestionario preliminar para la clasificación preliminar |
| ISO/IEC 42001 | §6.1.4 | Evaluación de impacto de los sistemas de IA sobre individuos, grupos y sociedad |
| ISO/IEC 42001 | Anexo A.5 | Controles de evaluación de impactos de los sistemas de IA |
| ISO/IEC 42001 | §6.1 | Riesgos para los objetivos de la organización, que cubre el registro de riesgos de negocio |
| RGPD | Art. 35 | Relación con la DPIA en la sección de datos |

## Módulos relacionados

- **[Análisis de modos de fallo (FMEA)](analisis-modos-de-fallo.md) y [Plan de tratamiento](plan-de-tratamiento.md):**
  alimentan las secciones 3 y 4 de la AISIA.
- **[Declaración de Aplicabilidad ISO 42001](declaracion-aplicabilidad.md):** usa las AISIA aprobadas.
- **[Inventario de sistemas de IA](inventario.md):** el cuestionario preliminar precede al alta.
- **Documentación del sistema** (módulo): la FRIA y la DPIA son evaluaciones de impacto con estructura
  legal propia.
- **Vistas:** [AISIA](../funcional/aisia.md), [Riesgos de negocio](../funcional/riesgos-negocio.md),
  [Cuestionarios preliminares](../funcional/cuestionario-preliminar.md).
