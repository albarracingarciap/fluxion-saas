---
id: FUN-EVIDENCIA-DETALLE
titulo: Detalle de evidencia
tipo: funcional
modulo: biblioteca-evidencias
audiencia: tecnica
version: 0.1
fuente:
  - apps/web/app/(app)/evidencias/[id]/page.tsx
  - apps/web/app/(app)/evidencias/[id]/evidence-detail-client.tsx
  - apps/web/lib/evidences/detail.ts
  - apps/web/app/(app)/evidencias/actions.ts
  - apps/web/lib/evidences/review-rules.ts
  - supabase/migrations/20261021110000_aprobaciones_resto_solo_circuito.sql
---

# Detalle de evidencia

Ficha de una [evidencia](../glosario.md#evidencia): metadatos, fichero o enlace, obligaciones y modos de
fallo que respalda, eventos y versiones. Permite enviarla a revisión, reabrirla y eliminarla.

## Propósito

Consultar toda la información de una evidencia y su trazabilidad, por ejemplo para un auditor, y
seguir su revisión, que se decide en [Aprobaciones](aprobaciones.md).

## Acceso y permisos

- **Ruta:** `/evidencias/[id]`
- **Navegación:**
  - el título o **Abrir evidencias** en la [Biblioteca de evidencias](evidencias.md);
  - las alertas de caducidad;
  - el dossier técnico del sistema.
- **Disponibilidad:** Core.

| Rol | Ver | Acciones permitidas |
|---|---|---|
| Todos los roles | Sí | Vista previa y apertura del enlace |
| Roles con permiso de edición (ver [Biblioteca de evidencias](evidencias.md#acceso-y-permisos)) | Ídem | Enviar a revisión, reabrir y eliminar |

La evidencia no se aprueba ni se rechaza en esta vista: se decide solo en [Aprobaciones](aprobaciones.md)
(B11g), y quien la aporta no puede decidirla (DP-01).

Si la evidencia no existe o es de otra organización, la vista devuelve «no encontrado».

## Campos

| Bloque | Contenido | Origen (`tabla.columna`) |
|---|---|---|
| Cabecera | Estado, sistema u «ORG», tipo, título, descripción, etiquetas | `system_evidences` |
| Metadatos | **Responsable**, **Revisor**, **Versión**, **Emitida**, **Caducidad** (en rojo si ha vencido, salvo en las sustituidas), **Revisada**, **Creada**, **Actualizada** | `owner_user_id`, `reviewed_by`, `version`, `issued_at`, `expires_at`, `reviewed_at`, `created_at`, `updated_at` |
| **Notas de revisión** | Si existen | `validation_notes` |
| **Obligaciones vinculadas** | Código, estado y prioridad | `system_obligation_evidences` → `system_obligations` |
| **Modos de fallo vinculados** | Código, estado de priorización y nombre | `system_failure_mode_evidences` → `system_failure_modes` |
| **Eventos de sistema** | Eventos del historial que citan la evidencia, hasta 50 | `ai_system_history` |
| **Historial de versiones** | Cambios con su diferencia campo a campo | `system_evidence_versions` |

> TODO: confirmar varios datos de esta vista.
> - **Estado de las obligaciones:** muestra valores que no existen en las obligaciones (Conforme, Parcial,
>   No conforme, Sin evaluar).
> - **Estado de los modos de fallo:** aparece en inglés.
> - **Enlaces:** los de obligaciones y modos de fallo llevan a pestañas que no existen, y acaban en la
>   pestaña Obligaciones de la ficha.
> - **Cláusulas del sistema de gestión:** la vista y la biblioteca no cuentan las cláusulas de ISO 42001 a las que está
>   vinculada la evidencia, y la dan por huérfana.
> - **Controles de la Declaración de Aplicabilidad:** la vista no muestra los controles que esta evidencia
>   valida.

## Acciones

| Acción | Quién | Qué hace | Efectos |
|---|---|---|---|
| **Vista previa** | Todos | Abre el fichero (PDF o imagen) o lo descarga | — |
| **Abrir URL** | Todos | Abre el enlace externo | — |
| **Ver sistema** | Todos | Navega a la pestaña Evidencias de la [Ficha del sistema](ficha-sistema.md) | — |
| **Enviar a revisión** · **Reabrir borrador** | Roles con permiso | Ciclo de revisión, como en la [Biblioteca de evidencias](evidencias.md#acciones) | — |
| **La revisión se decide en Aprobaciones** (pendiente de revisión) | Todos | Enlace a [Aprobaciones](aprobaciones.md). Si no hay solicitud pendiente, se muestra en su lugar «Sin solicitud de aprobación abierta: modifícala o vuelve a enviarla a revisión.» | — |
| **Eliminar** (no en las sustituidas) | Roles con permiso | Pide confirmación («¿Eliminar permanentemente?») y elimina | Vuelve a la biblioteca; si falla, se queda y muestra el error |

La vista no permite editar la evidencia, cambiar el fichero ni gestionar sus vínculos: eso se hace desde
la biblioteca o desde la ficha del sistema.

Los errores de revisión y de eliminación se muestran junto a los botones (B10).

## Validaciones

Las de revisión de la [Biblioteca de evidencias](evidencias.md#validaciones), entre ellas la falta de
política de aprobación activa al enviarla a revisión.

## Estados

Ver [Biblioteca de evidencias](evidencias.md#estados).

## Vistas relacionadas

- [Biblioteca de evidencias](evidencias.md), [Ficha del sistema](ficha-sistema.md),
  [Aprobaciones](aprobaciones.md).
- Negocio: [Biblioteca de evidencias](../negocio/biblioteca-evidencias.md).
