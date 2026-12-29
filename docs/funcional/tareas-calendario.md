---
id: FUN-TAREAS-CALENDARIO
titulo: Calendario de tareas
tipo: funcional
modulo: tareas
audiencia: tecnica
version: 0.2
fuente:
  - apps/web/app/(app)/tareas/calendario/page.tsx
  - apps/web/components/tasks/CalendarView.tsx
  - apps/web/components/tasks/WorkHeader.tsx
---

# Calendario de tareas

Calendario mensual de las [tareas](../glosario.md#tarea) según su fecha límite.

## Propósito

Ver qué vence cada día y crear tareas con fecha.

## Acceso y permisos

- **Ruta:** `/tareas/calendario`
- **Menú:** **Mi trabajo › Tareas**, vista **Calendario**.
- **Disponibilidad:** Core.

Permisos como en [Tareas](tareas.md#acceso-y-permisos).

## Campos

- **Cabecera:** la de [Mi trabajo](tareas.md#campos), con **Mías** o **Del equipo**.
- **Mes:** mes y año, flechas para cambiar y botón **Hoy**.
- **Cuadrícula:** de lunes a domingo, con hasta tres tareas por día y «+N más».
- **Cada tarea:**
  - punto de color según la prioridad;
  - en rojo si está vencida;
  - en gris y tachada si está completada o cancelada.
- **Sin fecha de vencimiento (N):** tareas sin fecha que no están completadas ni canceladas.

No tiene más filtros.

## Acciones

| Acción | Quién | Qué hace | Efectos |
|---|---|---|---|
| **+** en un día | Con permiso | Abre **Crear tarea** con esa fecha límite | — |
| Pulsar una tarea | Todos | Abre su ficha, como en [Tareas](tareas.md#campos) | — |
| ‹ › / **Hoy** | Todos | Cambian de mes | — |

> TODO: confirmar un comportamiento.
> - **Días pasados:** el **+** aparece, pero el formulario no deja guardar porque la fecha es anterior a
>   hoy.

## Validaciones

Las de [Tareas](tareas.md#validaciones).

## Estados

Ver [Tareas](tareas.md#estados).

## Vistas relacionadas

- [Tareas](tareas.md), [Kanban](kanban.md).
- Negocio: [Tareas](../negocio/tareas.md).
