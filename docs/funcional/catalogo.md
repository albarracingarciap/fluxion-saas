---
id: FUN-CATALOGO
titulo: Catálogo de tablas básicas
tipo: funcional
modulo: catalogo-tablas-basicas
audiencia: tecnica
version: 0.2
fuente:
  - apps/web/app/(app)/datos/actions.ts
  - apps/web/lib/auth/platform.ts
  - apps/web/app/(app)/datos/page.tsx
  - apps/web/components/layout/sidebar.tsx
---

# Catálogo de tablas básicas

Página de entrada al [catálogo de tablas básicas](../glosario.md#catálogo-de-tablas-básicas): los datos
de referencia con los que trabaja CompaaS IA.

## Propósito

Dar acceso a cada tabla del catálogo y a sus relaciones. La vista se titula **Catálogos**:
«Modos de fallo, medidas, obligaciones y demás catálogos con los que trabaja la aplicación.».

## Acceso y permisos

- **Ruta:** `/datos`
- **Menú:** **Administración › Catálogos**. Desde aquí se abre cada tabla.
- **Disponibilidad:** Core.

| Rol | Ver | Acciones permitidas |
|---|---|---|
| Todos los roles | Sí | Navegar |

Hoy hay un único catálogo, común a todas las organizaciones: el
[catálogo estándar de CompaaS IA](../glosario.md#catálogo-estándar-de-compaas-ia). Lo modifica solo la
administración de la plataforma (`profiles.platform_role` = `platform_admin`, equipo de CompaaS IA); el resto
de roles lo consultan. Cada acción de escritura lo comprueba en el servidor (`lib/auth/platform.ts`) y las
vistas ocultan los botones de alta, edición y borrado (`canEditCatalogs`).

> **Pendiente de implementar.** Catálogo por organización, a partir de una copia del catálogo estándar,
> mantenido por el Administrador de cada organización, y oferta de actualizaciones (`_inventario.md` §14.1).

> TODO: confirmar el nombre de la página: el menú y el título dicen «Catálogos»; el glosario, «Catálogo de tablas
> básicas».

## Campos

**Catálogos maestros:**

| Tarjeta | Descripción en la vista | Vista |
|---|---|---|
| **Modos de Fallo** | Vectores de riesgo con criterios R.I.D.E., severidad por defecto y dimensiones | [Catálogo de modos de fallo](catalogo-modos-de-fallo.md) |
| **Medidas de Control** | Plantillas de controles con guía de implementación y referencias normativas | [Catálogo de medidas](catalogo-medidas.md) |
| **Tipos de Evidencia** | Categorías de evidencia que se vinculan a obligaciones | [Catálogo de tipos de evidencia](catalogo-tipos-de-evidencia.md) |
| **Obligaciones** | Obligaciones por marco: AI Act, ISO 42001, RGPD, DORA… | [Catálogo de obligaciones](catalogo-obligaciones.md) |

**Correspondencias y grafos:**

| Tarjeta | Descripción en la vista | Vista |
|---|---|---|
| **Obligación ↔ Evidencia** | Tipos de evidencia requeridos, recomendados u opcionales por obligación | [Obligación y evidencia](catalogo-obligacion-evidencia.md) |
| **Modo ↔ Medida** | Medidas de control por modo de fallo, con la mitigación principal | [Modo de fallo y medida](catalogo-modo-medida.md) |
| **Relaciones Causales** | Relaciones causa-efecto del grafo causal | [Relaciones causales](catalogo-relaciones-causales.md) |
| **Grafo Causal** | Visualización interactiva del grafo | [Grafo causal](catalogo-grafo-causal.md) |

La página no muestra recuentos.

## Acciones

| Acción | Quién | Qué hace | Efectos |
|---|---|---|---|
| **Gestionar registros** (cada tarjeta) | Todos | Navega a la vista de la tabla | — |

## Validaciones

No aplica.

## Estados

No aplica.

## Vistas relacionadas

- Las ocho vistas del catálogo, enlazadas en **Campos**.
- Negocio: [Catálogo de tablas básicas](../negocio/catalogo-tablas-basicas.md).
