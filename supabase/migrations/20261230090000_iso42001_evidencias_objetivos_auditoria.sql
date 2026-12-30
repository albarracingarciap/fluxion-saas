-- C-02 · Evidencias correctas para §6.2 (objetivos) y §9.2 (auditoría interna).
--
-- El catálogo pedía la «Política de IA» para los objetivos y el «Acta de
-- revisión por dirección» para la auditoría interna. Con una evidencia válida
-- de ese tipo, la aplicación proponía dar por resuelta la cláusula sin que el
-- documento la acreditase.
--
--   §6.2: Política de IA → Objetivos de IA
--   §9.2: Acta de revisión por dirección → Programa e Informe de auditoría interna
--   §5.2: pasa a pedir la Política de IA. La cláusula no estaba en el catálogo
--         (C-03 dejó su texto en el código) y hace falta para poder pedirla.
--
-- No cambia el estado de ninguna cláusula: las que ya están resueltas se listan
-- para que las revise una persona.
--
-- Idempotente. Se detiene sin cambiar nada si un código nuevo ya se usa para otro tipo.

-- ── 1. Tipos de evidencia ──────────────────────────────────────────────────

DO $$
DECLARE d record;
BEGIN
  FOR d IN
    SELECT t.code, t.name
      FROM compliance.evidence_types t
      JOIN (VALUES ('EVT-DOC-06', 'Objetivos de IA'),
                   ('EVT-PRO-06', 'Programa de auditoría interna'),
                   ('EVT-PRO-07', 'Informe de auditoría interna')) AS n(code, name)
        ON n.code = t.code AND n.name <> t.name
  LOOP
    RAISE EXCEPTION 'C-02: el código % ya existe con el nombre «%». No se ha cambiado nada.', d.code, d.name;
  END LOOP;
END;
$$;

INSERT INTO compliance.evidence_types (code, name, description, category) VALUES
  ('EVT-DOC-06', 'Objetivos de IA',
   'Objetivos del sistema de gestión de la IA, con su medida, responsable, plazo y forma de evaluarlos (ISO/IEC 42001, §6.2)', 'documental'),
  ('EVT-PRO-06', 'Programa de auditoría interna',
   'Planificación de las auditorías internas del sistema de gestión: frecuencia, métodos, responsables, criterios y alcance (ISO/IEC 42001, §9.2)', 'proceso'),
  ('EVT-PRO-07', 'Informe de auditoría interna',
   'Resultados de una auditoría interna del sistema de gestión, comunicados a la dirección que corresponda (ISO/IEC 42001, §9.2)', 'proceso')
ON CONFLICT (code) DO NOTHING;


-- ── 2. §5.2 en el catálogo ─────────────────────────────────────────────────

INSERT INTO compliance.obligations (code, framework, article, title, description)
VALUES ('ISO42001-5.2', 'ISO_42001', '§5.2', 'Política de IA',
        'La dirección establece una política de IA adecuada a la organización, la documenta y la comunica.')
ON CONFLICT (code) DO NOTHING;


-- ── 3. Qué evidencia pide cada cláusula ────────────────────────────────────

INSERT INTO compliance.obligation_evidence_types (obligation_id, evidence_type_id, requirement_level, notes)
SELECT o.id, t.id, 'mandatory', 'C-02'
  FROM (VALUES
    ('ISO42001-5.2', 'EVT-DOC-01'),
    ('ISO42001-6.2', 'EVT-DOC-06'),
    ('ISO42001-9.2', 'EVT-PRO-06'),
    ('ISO42001-9.2', 'EVT-PRO-07')
  ) AS v(obligation, evidence)
  JOIN compliance.obligations o ON o.code = v.obligation
  JOIN compliance.evidence_types t ON t.code = v.evidence
ON CONFLICT (obligation_id, evidence_type_id) DO UPDATE SET requirement_level = 'mandatory';

DELETE FROM compliance.obligation_evidence_types x
 USING compliance.obligations o, compliance.evidence_types t
 WHERE x.obligation_id = o.id AND x.evidence_type_id = t.id
   AND (o.code, t.code) IN (('ISO42001-6.2', 'EVT-DOC-01'), ('ISO42001-9.2', 'EVT-PRO-01'));


-- ── 4. Comprobación y cláusulas que conviene revisar ───────────────────────

DO $$
DECLARE d record; n integer;
BEGIN
  SELECT count(*) INTO n
    FROM compliance.obligation_evidence_types x
    JOIN compliance.obligations o ON o.id = x.obligation_id
    JOIN compliance.evidence_types t ON t.id = x.evidence_type_id
   WHERE x.requirement_level = 'mandatory'
     AND (o.code, t.code) IN (('ISO42001-5.2', 'EVT-DOC-01'), ('ISO42001-6.2', 'EVT-DOC-06'),
                              ('ISO42001-9.2', 'EVT-PRO-06'), ('ISO42001-9.2', 'EVT-PRO-07'));
  IF n <> 4 THEN
    RAISE EXCEPTION 'C-02: se esperaban 4 correspondencias y hay %. No se ha cambiado nada.', n;
  END IF;

  FOR d IN SELECT organization_id, obligation_code FROM fluxion.organization_obligations
            WHERE status = 'resolved' AND obligation_code IN ('ISO42001-6.2', 'ISO42001-9.2') LOOP
    RAISE WARNING 'C-02: revisar % de la organización %, resuelta antes del cambio', d.obligation_code, d.organization_id;
  END LOOP;
END;
$$;
