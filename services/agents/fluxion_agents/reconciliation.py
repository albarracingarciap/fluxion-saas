"""
fluxion_agents/reconciliation.py
Reglas de la reconciliación de la clasificación (C-31). Módulo puro, sin base
de datos ni red.
"""

from typing import Iterable, Optional

# Quién concilia o descarta una reclasificación (decisión D-9). Espejo de
# RECONCILE_ROLES en apps/web/lib/ai-act/reconciliation.ts.
RECONCILE_ROLES = frozenset({"org_admin", "sgai_manager", "compliance_analyst"})

NO_PERMISSION = (
    "Solo el Administrador, el Responsable del SGAI o el Analista de cumplimiento "
    "pueden resolver una reclasificación."
)

# Resoluciones válidas para cada tipo de cambio. Sin esta comprobación, una
# obligación nueva resuelta como «archived» desaparecería sin aprobación.
VALID_RESOLUTIONS = {
    "added": {"accepted", "excluded"},
    "removed": {"preserved", "archived"},
    "unchanged": {"preserved"},
}


def can_reconcile(profile: dict) -> bool:
    """Mira todos los roles del miembro; `role` es solo el principal (B23a)."""
    roles: Iterable[str] = profile.get("roles") or [profile.get("role")]
    return any(r in RECONCILE_ROLES for r in roles)


def is_valid_resolution(diff_type: str, resolution: Optional[str]) -> bool:
    return resolution in VALID_RESOLUTIONS.get(diff_type, set())
