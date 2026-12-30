-- C-16 · Comparar el plan de tratamiento con el anexo A (ISO/IEC 42001, §6.1.3).
--
--   fluxion.controls.soa_control_codes: controles del anexo A a los que equivale
--   un control propio. Los del catálogo no la usan: su correspondencia está en
--   compliance.control_template_soa_controls.
--
--   fluxion.treatment_plans.annex_a_conclusion: conclusión escrita de la
--   comparación. Opcional: no impide enviar el plan.
--
-- No cambia ningún dato. Se aplica ANTES de desplegar la web, que lee las dos columnas.
-- Idempotente.

ALTER TABLE fluxion.controls
  ADD COLUMN IF NOT EXISTS soa_control_codes text[] NOT NULL DEFAULT '{}';

ALTER TABLE fluxion.treatment_plans
  ADD COLUMN IF NOT EXISTS annex_a_conclusion text;

COMMENT ON COLUMN fluxion.controls.soa_control_codes IS
  'Controles del anexo A de la ISO/IEC 42001 a los que equivale un control propio (C-16). Vacío en los del catálogo.';
COMMENT ON COLUMN fluxion.treatment_plans.annex_a_conclusion IS
  'Conclusión de la comparación del plan con el anexo A (ISO/IEC 42001, §6.1.3; C-16).';

DO $$ BEGIN
  ALTER TABLE fluxion.controls ADD CONSTRAINT chk_controls_soa_control_codes CHECK (soa_control_codes <@ ARRAY[
    'A.2.2', 'A.2.3', 'A.2.4', 'A.3.2', 'A.3.3', 'A.4.2', 'A.4.3', 'A.4.4', 'A.4.5', 'A.4.6',
    'A.5.2', 'A.5.3', 'A.5.4', 'A.5.5', 'A.6.1.2', 'A.6.1.3', 'A.6.2.2', 'A.6.2.3', 'A.6.2.4',
    'A.6.2.5', 'A.6.2.6', 'A.6.2.7', 'A.6.2.8', 'A.7.2', 'A.7.3', 'A.7.4', 'A.7.5', 'A.7.6',
    'A.8.2', 'A.8.3', 'A.8.4', 'A.8.5', 'A.9.2', 'A.9.3', 'A.9.4', 'A.10.2', 'A.10.3', 'A.10.4'
  ]::text[]);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
