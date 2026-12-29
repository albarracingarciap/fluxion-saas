---
id: FUN-NAVEGACION
titulo: Navegación
tipo: funcional
modulo: transversal
audiencia: tecnica
version: 0.1
fuente:
  - apps/web/app/(app)/layout.tsx
  - apps/web/lib/navigation/areas.ts
  - apps/web/components/layout/sidebar.tsx
  - apps/web/components/layout/area-tabs.tsx
  - apps/web/components/layout/location-path.tsx
  - apps/web/components/layout/topbar.tsx
  - apps/web/components/layout/overdue-reviews-banner.tsx
  - apps/web/components/notifications/NotificationsBell.tsx
  - apps/web/components/assistant/AssistantPanel.tsx
  - apps/web/components/assistant/AssistantToggle.tsx
  - apps/web/lib/store/sidebarStore.ts
  - apps/web/lib/store/authStore.ts
  - apps/web/lib/modules/entitlements.ts
---

# Navegación

Elementos comunes a todas las vistas de la aplicación: menú lateral, pestañas de área, barra superior, campana de
notificaciones, aviso de revisiones y botón del [Asistente SGAI](../glosario.md#asistente-sgai). No es una
ruta propia.

## Propósito

Dar acceso a todas las áreas de CompaaS IA y mostrar en todo momento los avisos que requieren atención:
sistemas detectados pendientes, incidentes con plazo, revisiones periódicas y notificaciones.

## Acceso y permisos

- **Ruta:** todas las vistas bajo el layout de la aplicación (`app/(app)/layout.tsx`).
- **Disponibilidad:** Core.

| Rol | Ver | Acciones permitidas |
|---|---|---|
| Todos los roles | Las mismas ocho áreas. Tres pestañas de Administración dependen del rol | Navegar, consultar notificaciones, abrir el asistente, cerrar sesión |

Las entradas condicionales dependen de los [módulos](../glosario.md#módulo) activos de la organización.
Un módulo está activo si su estado es `enabled` o `trial` y no ha vencido.

## Campos

### Menú lateral y pestañas

El menú tiene ocho áreas. Al abrir una, sus pantallas aparecen como pestañas sobre el contenido. Áreas, pestañas y
ubicación de cada pantalla se definen en `lib/navigation/areas.ts`.

| Área | Pestañas | Condición |
|---|---|---|
| **Inicio** | — | — |
| **Sistemas de IA** | Sistemas · Descubrimientos | Descubrimientos, solo con `connector-mlflow` o `shadow-ai` activo. Sin él no hay pestañas |
| **Riesgos y tratamiento** | Evaluaciones · Planes · Gaps | — |
| **ISO 42001** | Sistema de gestión · Declaración de Aplicabilidad | — |
| **Evidencias** | — | — |
| **Mi trabajo** | Tareas · Aprobaciones | Tablero (`/kanban`) y Calendario (`/tareas/calendario`) son vistas de Tareas; Métricas, recurrentes y plantillas están en su menú **Más** |
| **Operación** | Incidentes · Supervisión humana · Uso y coste | — |
| **Administración** | Organización · Usuarios y roles · Flujos de aprobación · Conectores y avisos · Seguridad y auditoría · Catálogos | Flujos de aprobación: Administrador, Responsable del SGAI y CAIO. Conectores y avisos, y Seguridad y auditoría: Administrador |

- **Contadores:** Sistemas de IA muestra los descubrimientos pendientes; Operación, los incidentes graves con
  notificación pendiente o solo inicial. También aparecen en su pestaña.
- **Pestañas:** solo se ven en las pantallas principales del área. Más adentro, la ubicación permite volver.
- El menú se puede colapsar; el estado se recuerda en el navegador. Colapsado, cada área muestra su icono, con un
  punto si tiene avisos.
- Al pie aparece el chip de la organización: logotipo o iniciales, nombre, rol y plan.

**Direcciones.** Reorganizar el menú no ha cambiado las rutas. Solo se redirigen las de los ajustes personales:

| Dirección anterior | Lleva a |
|---|---|
| `/ajustes` | `/perfil` |
| `/ajustes?tab=mi-cuenta` | `/perfil?tab=preferencias` |
| `/ajustes?tab=notificaciones` | `/perfil?tab=notificaciones` |
| `/ajustes?tab=sesiones` | `/perfil?tab=seguridad` |

> TODO: confirmar un comportamiento del chip de la organización: parece pulsable, pero no hace nada.

El chip muestra el rol principal del miembro con su nombre del glosario (antes mostraba «Miembro» para
casi todos los roles).

### Barra superior

| Elemento | Contenido |
|---|---|
| Ubicación | Área › pantalla › detalle, con enlaces a los niveles anteriores. Dentro de un sistema muestra su nombre: «Sistemas de IA › Asistente demo › Plan de tratamiento» |
| Campana | Número de notificaciones no leídas («99+» por encima de 99), actualizado cada 30 segundos |
| Usuario | Nombre, rol principal (Administrador, Responsable del SGAI, CAIO, DPO, Responsable del sistema, Analista de riesgos, Analista de cumplimiento, Directivo, Auditor, Lector) y avatar o iniciales |

### Aviso de revisiones

Banda sobre el contenido cuando hay acciones aceptadas o pospuestas con revisión vencida o en los
próximos 30 días ([revisión periódica](../glosario.md#revisión-periódica)):
- **Variante roja**, si hay vencidas: «N revisiones vencidas … requieren re-evaluación inmediata».
- **Variante ámbar**, si solo hay próximas.

### Asistente

Botón flotante abajo a la derecha, presente en todas las vistas, que abre el panel del Asistente SGAI.
Ver [Asistente SGAI](asistente-sgai.md).

## Acciones

| Acción | Quién | Qué hace | Efectos |
|---|---|---|---|
| Entradas del menú | Todos | Navegan a la vista | — |
| **Colapsar menú** / **Expandir menú** | Todos | Cambia el ancho del menú | Se guarda en el navegador |
| Campana | Todos | Abre las 10 últimas notificaciones | — |
| Pulsar una notificación | Todos | Navega a su enlace | La marca como leída |
| **Marcar todas** | Todos | Marca todas como leídas | Actualiza `notifications.read_at` |
| **Ver todas las notificaciones →** | Todos | Navega a [Notificaciones](notificaciones.md) | — |
| **Mi perfil** | Todos | Navega a [Perfil](perfil.md) | — |
| **Cerrar sesión** | Todos | Cierra la sesión de Supabase y vuelve a `/login` | Sin registro de auditoría |
| **Ver revisiones** (aviso) | Todos | Navega a [Revisiones pendientes](revisiones-pendientes.md) | — |
| Descartar aviso (X) | Todos | Oculta el aviso durante 24 horas | Se guarda en el navegador |
| Botón del asistente | Todos | Abre el panel del asistente | — |

## Validaciones

No aplica.

## Estados

No aplica.

## Vistas relacionadas

- [Dashboard](dashboard.md), [Notificaciones](notificaciones.md), [Perfil](perfil.md),
  [Ajustes](ajustes.md), [Asistente SGAI](asistente-sgai.md).
- Negocio: [Plataforma](../negocio/plataforma.md), [Módulos y planes](../negocio/modulos-y-planes.md).
