-- C-31 (2/2) · Una sola obligación activa por sistema y código.
--
-- Si quedan duplicados, se detiene sin cambiar nada: archivar una obligación
-- puede ocultar trabajo hecho y lo decide una persona. Para cada duplicado, se
-- conserva la fila buena y se archivan las demás (`archived_at`, `archive_note`).

DO $$
DECLARE
  v_n integer;
BEGIN
  SELECT count(*) INTO v_n FROM (
    SELECT 1 FROM fluxion.system_obligations
     WHERE source_framework = 'AI_ACT' AND archived_at IS NULL AND obligation_code IS NOT NULL
     GROUP BY ai_system_id, obligation_code
    HAVING count(*) > 1
  ) t;
  IF v_n > 0 THEN
    RAISE EXCEPTION 'Hay % obligaciones con duplicados activos: archiva las filas sobrantes y vuelve a aplicar esta migración.', v_n
      USING HINT = 'La migración 20261228090000 las lista; la consulta está en docs/producto/registro-de-cambios.md (C-31).';
  END IF;
END;
$$;

CREATE UNIQUE INDEX uq_system_obligations_active_code
    ON fluxion.system_obligations (ai_system_id, obligation_code)
 WHERE source_framework = 'AI_ACT' AND archived_at IS NULL AND obligation_code IS NOT NULL;

COMMENT ON INDEX fluxion.uq_system_obligations_active_code IS
  'Una sola obligación AI Act activa por sistema y código del catálogo (C-31).';
