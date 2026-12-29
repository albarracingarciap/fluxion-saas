-- C-31 (1/2) · Código de las obligaciones nacidas de una reconciliación.
--
-- La reconciliación guardaba las obligaciones con `obligation_key` y sin
-- `obligation_code`. El plan de despliegue y las acciones de la ficha las buscan
-- por el código: no las encontraban y, al editarlas, creaban un duplicado.
--
-- Rellena el código que falta y avisa de los duplicados activos, sin tocarlos:
-- los revisa una persona. El índice único va en la migración siguiente.

UPDATE fluxion.system_obligations
   SET obligation_code = COALESCE(fluxion.aiact_obligation_code(obligation_key), obligation_key)
 WHERE source_framework = 'AI_ACT'
   AND obligation_code IS NULL
   AND obligation_key IS NOT NULL;

DO $$
DECLARE
  d record;
  n integer := 0;
BEGIN
  FOR d IN
    SELECT ai_system_id, obligation_code, count(*) AS filas,
           string_agg(id::text || ' (' || status || ')', ', ' ORDER BY created_at) AS detalle
      FROM fluxion.system_obligations
     WHERE source_framework = 'AI_ACT' AND archived_at IS NULL AND obligation_code IS NOT NULL
     GROUP BY ai_system_id, obligation_code
    HAVING count(*) > 1
  LOOP
    n := n + 1;
    RAISE WARNING 'Obligación duplicada: sistema %, %, % filas: %', d.ai_system_id, d.obligation_code, d.filas, d.detalle;
  END LOOP;
  RAISE NOTICE 'C-31: % obligaciones con duplicados activos', n;
END;
$$;
