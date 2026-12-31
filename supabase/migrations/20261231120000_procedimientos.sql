-- ============================================================================
-- C-25 · Procedimientos (ISO/IEC 42001, §7.5, A.6.1.3 y A.9.2)
-- ============================================================================
-- Tres plantillas más de documentos de la organización, con la mecánica de C-04:
-- «Desarrollo responsable de la IA» y «Uso responsable de la IA», de las que hay
-- uno, y «Procedimiento», del que hay tantos como haga falta.
--
--   1. `documents.series_id` distingue un procedimiento de otro: lo comparten las
--      versiones del mismo. NULL en los documentos de los que solo hay uno. Las
--      columnas `retired_*` dicen cuándo, quién y por qué se retiró.
--   2. Reglas por serie: una versión vigente y otra en preparación, reabrir y el
--      enlace de Aprobaciones. El nombre solo cambia en borrador.
--   3. Descartar un borrador y retirar un procedimiento, en una sola operación y
--      solo para el rol de servicio: la aplicación comprueba el permiso.
--   4. Plantillas.
--   5. Política de aprobación única para las tres: el Responsable del SGAI.
--
-- No cambia ningún documento. Se aplica ANTES de desplegar la web. Idempotente.
-- ============================================================================


-- ── 1. Plantillas y series ──────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION fluxion.is_org_document_template(p_key text) RETURNS boolean
    LANGUAGE sql IMMUTABLE
    AS $$ SELECT p_key IN ('ai_policy', 'aims_scope', 'aims_description', 'responsible_development', 'responsible_use', 'procedure') $$;

ALTER TABLE fluxion.document_templates
  DROP CONSTRAINT IF EXISTS document_templates_key_check;
ALTER TABLE fluxion.document_templates
  ADD CONSTRAINT document_templates_key_check
  CHECK (key IN ('annex_iv', 'model_card', 'fria', 'dpia', 'approval_minutes', 'aisia', 'eu_registry', 'post_market_plan', 'ai_policy', 'aims_scope', 'aims_description', 'responsible_development', 'responsible_use', 'procedure'));

ALTER TABLE fluxion.documents
  ADD COLUMN IF NOT EXISTS series_id uuid,
  ADD COLUMN IF NOT EXISTS retired_at timestamptz,
  ADD COLUMN IF NOT EXISTS retired_by uuid REFERENCES fluxion.profiles(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS retired_reason text;

COMMENT ON COLUMN fluxion.documents.series_id IS
  'Procedimiento al que pertenece la versión (C-25). Lo comparten todas sus versiones. NULL salvo en la plantilla `procedure`.';
COMMENT ON COLUMN fluxion.documents.retired_at IS
  'Cuándo se retiró el procedimiento (C-25). Queda como `superseded` y no se reabre.';

ALTER TABLE fluxion.documents
  DROP CONSTRAINT IF EXISTS chk_documents_series;
ALTER TABLE fluxion.documents
  ADD CONSTRAINT chk_documents_series
  CHECK ((template_key = 'procedure') = (series_id IS NOT NULL));

ALTER TABLE fluxion.documents
  DROP CONSTRAINT IF EXISTS chk_documents_retired;
ALTER TABLE fluxion.documents
  ADD CONSTRAINT chk_documents_retired
  CHECK (retired_at IS NULL OR (status = 'superseded' AND retired_reason IS NOT NULL));

-- Se rehacen porque una conexión abierta conserva la lista de plantillas anterior (C-09).
ALTER TABLE fluxion.documents
  DROP CONSTRAINT IF EXISTS chk_documents_organization_scope;
ALTER TABLE fluxion.documents
  ADD CONSTRAINT chk_documents_organization_scope
  CHECK (NOT fluxion.is_org_document_template(template_key) OR ai_system_id IS NULL);

DROP INDEX IF EXISTS fluxion.uq_documents_org_working;
CREATE UNIQUE INDEX uq_documents_org_working
  ON fluxion.documents (organization_id, template_key, COALESCE(series_id, '00000000-0000-0000-0000-000000000000'::uuid))
  WHERE fluxion.is_org_document_template(template_key) AND status IN ('draft', 'in_review');

DROP INDEX IF EXISTS fluxion.uq_documents_org_current;
CREATE UNIQUE INDEX uq_documents_org_current
  ON fluxion.documents (organization_id, template_key, COALESCE(series_id, '00000000-0000-0000-0000-000000000000'::uuid))
  WHERE fluxion.is_org_document_template(template_key) AND status = 'approved';


-- ── 2. Reglas por serie ─────────────────────────────────────────────────────

/** Al aprobarse una versión, la vigente queda sustituida en la misma operación. */
CREATE OR REPLACE FUNCTION fluxion.trg_document_org_current() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path = fluxion, pg_temp
    AS $$
BEGIN
  IF NOT fluxion.is_org_document_template(NEW.template_key) OR NEW.status IS NOT DISTINCT FROM OLD.status THEN
    RETURN NEW;
  END IF;

  IF NEW.status = 'approved' THEN
    UPDATE fluxion.documents
       SET status = 'superseded', updated_at = now()
     WHERE organization_id = NEW.organization_id
       AND template_key = NEW.template_key
       AND series_id IS NOT DISTINCT FROM NEW.series_id
       AND status = 'approved'
       AND id <> NEW.id;
  ELSIF NEW.status = 'superseded' AND auth.uid() IS NOT NULL THEN
    RAISE EXCEPTION 'La versión vigente solo se sustituye al aprobar otra.'
      USING ERRCODE = 'check_violation';
  END IF;

  RETURN NEW;
END;
$$;

/** Lo que un usuario no puede cambiar en un documento de la organización. */
CREATE OR REPLACE FUNCTION fluxion.trg_document_series_rules() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path = fluxion, pg_temp
    AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT fluxion.is_org_document_template(NEW.template_key) THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    IF NEW.retired_at IS NOT NULL OR NEW.retired_by IS NOT NULL OR NEW.retired_reason IS NOT NULL THEN
      RAISE EXCEPTION 'Un documento nuevo no puede estar retirado.' USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
  END IF;

  IF NEW.series_id IS DISTINCT FROM OLD.series_id THEN
    RAISE EXCEPTION 'Una versión no cambia de procedimiento.' USING ERRCODE = 'check_violation';
  END IF;
  IF (NEW.retired_at, NEW.retired_by, NEW.retired_reason) IS DISTINCT FROM (OLD.retired_at, OLD.retired_by, OLD.retired_reason) THEN
    RAISE EXCEPTION 'El procedimiento se retira desde su pantalla.' USING ERRCODE = 'check_violation';
  END IF;
  IF NEW.title IS DISTINCT FROM OLD.title AND OLD.status <> 'draft' THEN
    RAISE EXCEPTION 'El nombre solo se cambia en borrador.' USING ERRCODE = 'check_violation';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_document_series_rules ON fluxion.documents;
CREATE TRIGGER trg_document_series_rules
  BEFORE INSERT OR UPDATE ON fluxion.documents
  FOR EACH ROW EXECUTE FUNCTION fluxion.trg_document_series_rules();

CREATE OR REPLACE FUNCTION fluxion.document_reopen(p_document_id uuid) RETURNS uuid
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path = fluxion, pg_temp
    AS $$
DECLARE
  v_doc     fluxion.documents;
  v_perfil  uuid;
  v_nuevo   uuid;
BEGIN
  SELECT * INTO v_doc FROM fluxion.documents WHERE id = p_document_id FOR UPDATE;

  IF v_doc.id IS NULL THEN
    RAISE EXCEPTION 'Expediente no encontrado.';
  END IF;

  SELECT p.id INTO v_perfil
  FROM fluxion.profiles p
  WHERE p.user_id = auth.uid()
    AND p.organization_id = v_doc.organization_id;

  IF v_perfil IS NULL THEN
    RAISE EXCEPTION 'Expediente no encontrado.';
  END IF;

  -- C-04: esta función no pasa por las políticas de la tabla.
  IF v_doc.ai_system_id IS NULL AND NOT fluxion.can_edit_org_documents(v_doc.organization_id) THEN
    RAISE EXCEPTION 'No tienes permiso para preparar una versión nueva.'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  IF v_doc.status <> 'approved' THEN
    RAISE EXCEPTION 'Solo se reabre un expediente aprobado.'
      USING ERRCODE = 'check_violation';
  END IF;

  IF fluxion.is_org_document_template(v_doc.template_key) THEN
    -- La vigente sigue aprobada hasta que se aprueba la nueva.
    IF EXISTS (
      SELECT 1 FROM fluxion.documents d
       WHERE d.organization_id = v_doc.organization_id
         AND d.template_key = v_doc.template_key
         AND d.series_id IS NOT DISTINCT FROM v_doc.series_id
         AND d.status IN ('draft', 'in_review')
    ) THEN
      RAISE EXCEPTION 'Ya hay una versión en preparación.'
        USING ERRCODE = 'check_violation';
    END IF;
  ELSE
    UPDATE fluxion.documents
    SET status = 'superseded', updated_at = now()
    WHERE id = v_doc.id;
  END IF;

  INSERT INTO fluxion.documents (
    organization_id, ai_system_id, template_key, template_version, title,
    status, content, created_by, version, previous_id, series_id
  ) VALUES (
    v_doc.organization_id, v_doc.ai_system_id, v_doc.template_key, v_doc.template_version, v_doc.title,
    'draft', v_doc.content, v_perfil, v_doc.version + 1, v_doc.id, v_doc.series_id
  )
  RETURNING id INTO v_nuevo;

  RETURN v_nuevo;
END;
$$;

CREATE OR REPLACE VIEW fluxion.v_approval_requests
WITH (security_invoker = true) AS
SELECT
  r.id,
  r.organization_id,
  r.object_type,
  r.object_id,
  r.status,
  r.current_position,
  r.requested_by,
  r.requested_at,
  r.closed_at,
  r.closed_reason,
  r.policy_snapshot ->> 'name'  AS policy_name,
  solicitante.full_name         AS requested_by_name,

  -- Etiqueta legible del objeto
  CASE r.object_type
    WHEN 'treatment_plan' THEN (
      SELECT s.name
        FROM fluxion.treatment_plans tp
        JOIN fluxion.fmea_evaluations e ON e.id = tp.evaluation_id
        LEFT JOIN fluxion.ai_systems s  ON s.id = e.system_id
       WHERE tp.id = r.object_id
    )
    -- Del contexto si el borrador se descartó (C-25): el histórico lo sigue nombrando.
    WHEN 'document' THEN COALESCE(
      (SELECT d.title FROM fluxion.documents d WHERE d.id = r.object_id),
      r.context ->> 'document_title'
    )
    -- AISIA del asistente retirado (B15c): la etiqueta se guardó en el contexto.
    WHEN 'aisia_assessment' THEN COALESCE(r.context ->> 'legacy_label', 'Evaluación AISIA')
    WHEN 'soa' THEN 'Declaración de Aplicabilidad ISO/IEC 42001'
    WHEN 'evidence' THEN (
      SELECT ev.title FROM fluxion.system_evidences ev WHERE ev.id = r.object_id
    )
    -- Del contexto: una exclusión rechazada o cancelada se borra, y el
    -- histórico tiene que seguir diciendo qué se pidió excluir.
    WHEN 'gap_disposition' THEN
      'Exclusión de gap · ' || COALESCE(
        r.context ->> 'gap_title',
        CASE r.context ->> 'gap_layer' WHEN 'fmea' THEN 'Riesgo sin tratar'
                                       WHEN 'normativo' THEN 'Obligación sin cubrir'
                                       ELSE r.context ->> 'gap_layer' END)
    ELSE NULL
  END AS object_label,

  -- Paso actual, sacado del snapshot: la politica viva puede haber cambiado.
  (SELECT s FROM jsonb_array_elements(r.policy_snapshot -> 'steps') s
    WHERE (s ->> 'position')::smallint = r.current_position) AS current_step,

  (SELECT count(*) FROM jsonb_array_elements(r.policy_snapshot -> 'steps')) AS total_steps,

  -- Votos a favor ya reunidos en el paso actual.
  (SELECT count(*)
     FROM fluxion.approval_decisions d
    WHERE d.request_id = r.id
      AND d.position = r.current_position
      AND d.decision = 'approved') AS approvals_in_step,

  -- Pantalla del objeto (B11a).
  CASE r.object_type
    WHEN 'treatment_plan' THEN (
      SELECT '/inventario/' || tp.system_id || '/fmea/' || tp.evaluation_id || '/plan'
        FROM fluxion.treatment_plans tp WHERE tp.id = r.object_id
    )
    WHEN 'document' THEN (
      SELECT CASE WHEN d.ai_system_id IS NOT NULL
                  THEN '/inventario/' || d.ai_system_id || '/expediente/' || d.template_key
                  -- C-04: documentos de la organización.
                  WHEN fluxion.is_org_document_template(d.template_key)
                  THEN '/plantillas/sgai-iso42001/documentos/' || d.template_key || COALESCE('/' || d.series_id, '') END
        FROM fluxion.documents d WHERE d.id = r.object_id
    )
    WHEN 'aisia_assessment' THEN
      CASE WHEN r.context ? 'legacy_ai_system_id'
           THEN '/inventario/' || (r.context ->> 'legacy_ai_system_id') || '/expediente/aisia' END
    WHEN 'soa' THEN '/plantillas/soa-iso42001'
    WHEN 'evidence' THEN '/evidencias/' || r.object_id
    WHEN 'gap_disposition' THEN '/gaps/excluded'
    ELSE NULL
  END AS object_href,

  -- Caducidad (B11c).
  r.expires_at

FROM fluxion.approval_requests r
LEFT JOIN fluxion.profiles solicitante ON solicitante.id = r.requested_by;


-- ── 3. Descartar y retirar ──────────────────────────────────────────────────

/**
 * Los PDF de esos documentos dejan de contar como evidencia. Se conservan como
 * «Sustituida», se cancela su revisión si estaba pendiente y dejan de acreditar
 * cláusulas y de avisar de su caducidad.
 */
CREATE OR REPLACE FUNCTION fluxion.org_document_withdraw_evidence(p_organization_id uuid, p_document_ids uuid[], p_note text) RETURNS void
    LANGUAGE plpgsql
    SET search_path = fluxion, pg_temp
    AS $$
DECLARE
  v_ids uuid[];
BEGIN
  SELECT array_agg(DISTINCT r.evidence_id) INTO v_ids
    FROM fluxion.document_renders r
   WHERE r.organization_id = p_organization_id
     AND r.document_id = ANY (p_document_ids)
     AND r.evidence_id IS NOT NULL;
  IF v_ids IS NULL THEN RETURN; END IF;

  UPDATE fluxion.approval_requests
     SET status = 'cancelled', closed_at = now(), closed_reason = p_note
   WHERE organization_id = p_organization_id AND object_type = 'evidence'
     AND object_id = ANY (v_ids) AND status = 'pending';

  UPDATE fluxion.system_evidences
     SET status = 'superseded', validation_notes = p_note, updated_at = now()
   WHERE organization_id = p_organization_id AND id = ANY (v_ids) AND status <> 'superseded';

  DELETE FROM fluxion.evidence_expiry_alerts WHERE evidence_id = ANY (v_ids);
  DELETE FROM fluxion.organization_obligation_evidences
   WHERE organization_id = p_organization_id AND evidence_id = ANY (v_ids);
END;
$$;

/** Borra una versión en borrador de un procedimiento. La vigente, si la hay, no cambia. */
CREATE OR REPLACE FUNCTION fluxion.org_procedure_discard(p_organization_id uuid, p_document_id uuid) RETURNS void
    LANGUAGE plpgsql
    SET search_path = fluxion, pg_temp
    AS $$
DECLARE
  v_doc fluxion.documents;
BEGIN
  SELECT * INTO v_doc FROM fluxion.documents
   WHERE id = p_document_id AND organization_id = p_organization_id AND template_key = 'procedure'
     FOR UPDATE;
  IF v_doc.id IS NULL THEN
    RAISE EXCEPTION 'Procedimiento no encontrado.';
  END IF;
  IF v_doc.status <> 'draft' THEN
    RAISE EXCEPTION 'Solo se descarta un borrador.' USING ERRCODE = 'check_violation';
  END IF;

  PERFORM fluxion.org_document_withdraw_evidence(p_organization_id, ARRAY[v_doc.id], 'El borrador del procedimiento se descartó.');

  -- Si llegó a enviarse, el histórico de Aprobaciones conserva su nombre.
  UPDATE fluxion.approval_requests
     SET context = COALESCE(context, '{}'::jsonb) || jsonb_build_object('document_title', v_doc.title)
   WHERE organization_id = p_organization_id AND object_type = 'document' AND object_id = v_doc.id;

  DELETE FROM fluxion.documents WHERE id = v_doc.id;
END;
$$;

/** Retira un procedimiento vigente. Sus versiones y sus PDF se conservan para consulta. */
CREATE OR REPLACE FUNCTION fluxion.org_procedure_retire(p_organization_id uuid, p_document_id uuid, p_profile_id uuid, p_reason text) RETURNS void
    LANGUAGE plpgsql
    SET search_path = fluxion, pg_temp
    AS $$
DECLARE
  v_doc    fluxion.documents;
  v_motivo text := btrim(COALESCE(p_reason, ''));
BEGIN
  SELECT * INTO v_doc FROM fluxion.documents
   WHERE id = p_document_id AND organization_id = p_organization_id AND template_key = 'procedure'
     FOR UPDATE;
  IF v_doc.id IS NULL THEN
    RAISE EXCEPTION 'Procedimiento no encontrado.';
  END IF;
  IF v_doc.status <> 'approved' THEN
    RAISE EXCEPTION 'Solo se retira un procedimiento vigente.' USING ERRCODE = 'check_violation';
  END IF;
  IF v_motivo = '' THEN
    RAISE EXCEPTION 'Indica por qué se retira.' USING ERRCODE = 'check_violation';
  END IF;
  IF EXISTS (
    SELECT 1 FROM fluxion.documents d
     WHERE d.organization_id = p_organization_id AND d.series_id = v_doc.series_id
       AND d.status IN ('draft', 'in_review')
  ) THEN
    RAISE EXCEPTION 'Hay una versión en preparación. Descártala antes de retirar el procedimiento.' USING ERRCODE = 'check_violation';
  END IF;

  UPDATE fluxion.documents
     SET status = 'superseded', retired_at = now(), retired_by = p_profile_id, retired_reason = v_motivo, updated_at = now()
   WHERE id = v_doc.id;

  PERFORM fluxion.org_document_withdraw_evidence(
    p_organization_id,
    ARRAY(SELECT d.id FROM fluxion.documents d WHERE d.organization_id = p_organization_id AND d.series_id = v_doc.series_id),
    'El procedimiento se retiró. Motivo: ' || v_motivo);
END;
$$;

REVOKE ALL ON FUNCTION fluxion.org_document_withdraw_evidence(uuid, uuid[], text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION fluxion.org_procedure_discard(uuid, uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION fluxion.org_procedure_retire(uuid, uuid, uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION fluxion.org_document_withdraw_evidence(uuid, uuid[], text) TO service_role;
GRANT EXECUTE ON FUNCTION fluxion.org_procedure_discard(uuid, uuid) TO service_role;
GRANT EXECUTE ON FUNCTION fluxion.org_procedure_retire(uuid, uuid, uuid, text) TO service_role;


-- ── 4. Plantillas ───────────────────────────────────────────────────────────

INSERT INTO fluxion.document_templates
  (organization_id, key, version, title, description, framework, validity_months, sections, is_active)
SELECT
  NULL, 'responsible_development', 1,
  'Desarrollo responsable de la IA',
  'ISO/IEC 42001, A.6.1.3. Cómo se diseña y se desarrolla un sistema de IA: fases, comprobaciones, datos, participación y control de cambios.',
  'iso42001', 12,
  $json$[
 {"ref": "DSA.1", "kind": "heading", "required": true, "source": "manual", "title": "1. Alcance", "guidance": "Qué se desarrolla con este procedimiento."},
 {"ref": "DSA.1.1", "kind": "field", "required": true, "source": "manual", "title": "Objeto y alcance", "guidance": "Qué sistemas de IA y qué equipos siguen este procedimiento, incluidos los desarrollos encargados a terceros y las modificaciones de sistemas ya existentes (ISO/IEC 42001, A.6.1.3)."},
 {"ref": "DSA.2", "kind": "heading", "required": true, "source": "manual", "title": "2. Fases", "guidance": "Cómo avanza un desarrollo y qué hace falta para avanzar."},
 {"ref": "DSA.2.1", "kind": "field", "required": true, "source": "manual", "title": "Fases del desarrollo", "guidance": "Las fases por las que pasa un sistema, desde la idea hasta su retirada. El texto de partida describe los pasos que sigue la aplicación: añade los de tu método de desarrollo, como diseño, construcción, pruebas y despliegue."},
 {"ref": "DSA.2.2", "kind": "field", "required": true, "source": "manual", "title": "Criterios de paso", "guidance": "Qué tiene que estar hecho para pasar de una fase a la siguiente y quién lo decide."},
 {"ref": "DSA.3", "kind": "heading", "required": true, "source": "manual", "title": "3. Comprobaciones", "guidance": "Qué se comprueba durante el desarrollo."},
 {"ref": "DSA.3.1", "kind": "field", "required": true, "source": "manual", "title": "Revisiones y pruebas", "guidance": "Qué se revisa y qué se prueba, en qué momento, con qué criterios de aceptación y quién lo hace."},
 {"ref": "DSA.3.2", "kind": "field", "required": true, "source": "manual", "title": "Datos", "guidance": "Qué se exige a los datos usados para entrenar, validar y probar: origen, calidad, sesgos, permisos y conservación."},
 {"ref": "DSA.3.3", "kind": "field", "required": true, "source": "manual", "title": "Participación de personas expertas y usuarias", "guidance": "Quién participa además del equipo de desarrollo, en qué fases y cómo se recoge lo que aporta. Por ejemplo, especialistas del ámbito, personas usuarias y personas a las que afecta el sistema."},
 {"ref": "DSA.4", "kind": "heading", "required": true, "source": "manual", "title": "4. Cambios y responsables", "guidance": "Cómo se mantiene el sistema y quién responde."},
 {"ref": "DSA.4.1", "kind": "field", "required": true, "source": "manual", "title": "Control de cambios", "guidance": "Cómo se solicita, se evalúa, se aprueba y se registra un cambio, y qué cambios obligan a repetir pasos anteriores."},
 {"ref": "DSA.4.2", "kind": "field", "required": true, "source": "manual", "title": "Responsables", "guidance": "Quién responde de cada fase y quién autoriza la puesta en servicio."}
]$json$::jsonb,
  true
WHERE NOT EXISTS (
  SELECT 1 FROM fluxion.document_templates WHERE organization_id IS NULL AND key = 'responsible_development' AND version = 1
);

INSERT INTO fluxion.document_templates
  (organization_id, key, version, title, description, framework, validity_months, sections, is_active)
SELECT
  NULL, 'responsible_use', 1,
  'Uso responsable de la IA',
  'ISO/IEC 42001, A.9.2. Cómo se autoriza, se supervisa y se suspende el uso de un sistema de IA.',
  'iso42001', 12,
  $json$[
 {"ref": "USO.1", "kind": "heading", "required": true, "source": "manual", "title": "1. Alcance", "guidance": "Qué usos de la IA cubre el procedimiento."},
 {"ref": "USO.1.1", "kind": "field", "required": true, "source": "manual", "title": "Objeto y alcance", "guidance": "Qué personas, áreas y sistemas de IA siguen este procedimiento, también cuando el sistema es de un tercero (ISO/IEC 42001, A.9.2)."},
 {"ref": "USO.2", "kind": "heading", "required": true, "source": "manual", "title": "2. Antes de usar un sistema", "guidance": "Cómo se autoriza un uso."},
 {"ref": "USO.2.1", "kind": "field", "required": true, "source": "manual", "title": "Solicitud y aprobación de un uso", "guidance": "Cómo se pide empezar a usar un sistema de IA o darle un uso nuevo, qué se comprueba y quién lo aprueba. El texto de partida describe lo que cubre la aplicación."},
 {"ref": "USO.2.2", "kind": "field", "required": true, "source": "manual", "title": "Condiciones y usos no permitidos", "guidance": "Qué debe cumplir quien usa un sistema de IA, qué datos no se pueden introducir y qué usos no se admiten. Debe ser coherente con la Política de IA y con las instrucciones del proveedor."},
 {"ref": "USO.3", "kind": "heading", "required": true, "source": "manual", "title": "3. Durante el uso", "guidance": "Cómo se vigila y qué se hace si algo falla."},
 {"ref": "USO.3.1", "kind": "field", "required": true, "source": "manual", "title": "Supervisión humana", "guidance": "Quién supervisa cada sistema, qué puede hacer y qué formación necesita. El texto de partida describe lo que cubre la aplicación."},
 {"ref": "USO.3.2", "kind": "field", "required": true, "source": "manual", "title": "Incidentes y suspensión del uso", "guidance": "Cómo se comunica un incidente, quién lo atiende y cuándo se suspende y se reanuda el uso. El texto de partida describe lo que cubre la aplicación."},
 {"ref": "USO.4", "kind": "heading", "required": true, "source": "manual", "title": "4. Responsables", "guidance": "Quién responde del procedimiento."},
 {"ref": "USO.4.1", "kind": "field", "required": true, "source": "manual", "title": "Responsables", "guidance": "Quién responde del uso de cada sistema, quién autoriza los usos y a quién se acude ante una duda."}
]$json$::jsonb,
  true
WHERE NOT EXISTS (
  SELECT 1 FROM fluxion.document_templates WHERE organization_id IS NULL AND key = 'responsible_use' AND version = 1
);

INSERT INTO fluxion.document_templates
  (organization_id, key, version, title, description, framework, validity_months, sections, is_active)
SELECT
  NULL, 'procedure', 1,
  'Procedimiento',
  'ISO/IEC 42001, §7.5. Un procedimiento del sistema de gestión, con su nombre propio.',
  'iso42001', 12,
  $json$[
 {"ref": "PRO.1", "kind": "heading", "required": true, "source": "manual", "title": "1. Objeto y alcance", "guidance": "Para qué es el procedimiento y a quién obliga."},
 {"ref": "PRO.1.1", "kind": "field", "required": true, "source": "manual", "title": "Objeto", "guidance": "Qué se consigue con el procedimiento."},
 {"ref": "PRO.1.2", "kind": "field", "required": true, "source": "manual", "title": "Alcance", "guidance": "A qué actividades, áreas, sistemas y personas se aplica."},
 {"ref": "PRO.1.3", "kind": "field", "required": true, "source": "manual", "title": "Responsables", "guidance": "Quién lo aplica, quién lo supervisa y quién lo mantiene al día."},
 {"ref": "PRO.2", "kind": "heading", "required": true, "source": "manual", "title": "2. Desarrollo", "guidance": "Cómo se hace."},
 {"ref": "PRO.2.1", "kind": "field", "required": true, "source": "manual", "title": "Desarrollo", "guidance": "Los pasos en orden: qué se hace, quién, cuándo y con qué medios."},
 {"ref": "PRO.3", "kind": "heading", "required": true, "source": "manual", "title": "3. Registros y documentos", "guidance": "Qué queda como prueba y en qué se apoya."},
 {"ref": "PRO.3.1", "kind": "field", "required": true, "source": "manual", "title": "Registros que genera", "guidance": "Qué registros quedan al aplicarlo, dónde se guardan y cuánto tiempo (ISO/IEC 42001, §7.5). Si no genera ninguno, indícalo."},
 {"ref": "PRO.3.2", "kind": "field", "required": false, "source": "manual", "title": "Documentos relacionados", "guidance": "Políticas, otros procedimientos y normas con los que se relaciona."}
]$json$::jsonb,
  true
WHERE NOT EXISTS (
  SELECT 1 FROM fluxion.document_templates WHERE organization_id IS NULL AND key = 'procedure' AND version = 1
);


-- ── 5. Política de aprobación ───────────────────────────────────────────────

CREATE OR REPLACE FUNCTION fluxion.seed_default_approval_policies(p_organization_id uuid)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER
SET search_path = fluxion, public
AS $$
DECLARE
  d        record;
  v_policy uuid;
  v_n      integer := 0;
BEGIN
  FOR d IN
    SELECT * FROM (VALUES
      ('treatment_plan',   'Plan de tratamiento · Nivel 1 (DP-01)', '{"approval_level": ["level_1"]}'::jsonb, 'role',           'sgai_manager',    NULL),
      ('treatment_plan',   'Plan de tratamiento · Nivel 2 (DP-01)', '{"approval_level": ["level_2"]}'::jsonb, 'committee_type', 'risk_committee',  'sgai_manager'),
      ('treatment_plan',   'Plan de tratamiento · Nivel 3 (DP-01)', '{"approval_level": ["level_3"]}'::jsonb, 'committee_type', 'director_review', 'executive'),
      ('document',         'Expediente · Anexo IV (DP-01)',          '{"template_key": ["annex_iv"]}'::jsonb, 'role',           'sgai_manager',    NULL),
      ('document',         'Expediente · Ficha para el registro UE',               '{"template_key": ["eu_registry"]}'::jsonb, 'role',        'sgai_manager',    NULL),
      ('document',         'Expediente · Plan de vigilancia poscomercialización', '{"template_key": ["post_market_plan"]}'::jsonb, 'role', 'sgai_manager',    NULL),
      ('document',         'Expediente · FRIA (DP-01)',              '{"template_key": ["fria"]}'::jsonb,     'committee_type', 'ai_committee',    'sgai_manager'),
      ('document',         'Expediente · DPIA (DP-01)',              '{"template_key": ["dpia"]}'::jsonb,     'function',       'data_controller', 'sgai_manager'),
      ('document',         'Expediente · Ficha del modelo',          '{"template_key": ["model_card"]}'::jsonb, 'role',         'sgai_manager',    NULL),
      ('document',         'Expediente · AISIA (DP-01)',             '{"template_key": ["aisia"]}'::jsonb,    'committee_type', 'ai_committee',    'sgai_manager'),
      ('document',         'Política de IA (DP-01)',                 '{"template_key": ["ai_policy"]}'::jsonb, 'role',         'executive',       NULL),
      ('document',         'Alcance del sistema de gestión (DP-01)', '{"template_key": ["aims_scope"]}'::jsonb, 'committee_type', 'director_review', 'executive'),
      ('document',         'Descripción del sistema de gestión (DP-01)', '{"template_key": ["aims_description"]}'::jsonb, 'role', 'sgai_manager', NULL),
      ('document',         'Procedimientos (DP-01)', '{"template_key": ["responsible_development", "responsible_use", "procedure"]}'::jsonb, 'role', 'sgai_manager', NULL),
      ('soa',              'Declaración de Aplicabilidad (DP-01)',   '{}'::jsonb,                             'committee_type', 'director_review', 'executive'),
      ('evidence',         'Evidencias (DP-01)',                     '{}'::jsonb,                             'role',           'sgai_manager',    NULL),
      ('gap_disposition',  'Exclusión de gaps (DP-07)',           '{"gap_layer": ["fmea", "normativo"]}'::jsonb, 'role',   'sgai_manager',    NULL)
    ) AS t(object_type, name, conditions, approver_type, approver_ref, fallback_role)
  LOOP
    -- Solo tipos sin ninguna política activa: si la organización ya configuró
    -- el suyo, se respeta.
    CONTINUE WHEN EXISTS (
      SELECT 1 FROM fluxion.approval_policies p
       WHERE p.organization_id = p_organization_id
         AND p.object_type::text = d.object_type
         AND p.is_active
         AND NOT p.is_default
    );
    -- Y sin repetir una ya sembrada.
    CONTINUE WHEN EXISTS (
      SELECT 1 FROM fluxion.approval_policies p
       WHERE p.organization_id = p_organization_id
         AND p.object_type::text = d.object_type
         AND p.is_active
         AND p.conditions = d.conditions
    );

    INSERT INTO fluxion.approval_policies (organization_id, object_type, name, conditions, author_can_approve, is_active, is_default)
    VALUES (p_organization_id, d.object_type::fluxion.approval_object_type, d.name, d.conditions, false, true, true)
    RETURNING id INTO v_policy;

    INSERT INTO fluxion.approval_policy_steps (policy_id, position, approver_type, approver_ref, quorum, allow_delegation, fallback_role)
    VALUES (v_policy, 1, d.approver_type::fluxion.approval_approver_type, d.approver_ref, NULL, true, d.fallback_role::fluxion.org_role);

    -- B11d: pasos de consulta de DP-01 delante del de aprobación.
    PERFORM fluxion.add_default_consultations(v_policy);

    v_n := v_n + 1;
  END LOOP;

  RETURN v_n;
END;
$$;

-- Las organizaciones que ya existen, salvo que alguna política activa nombre ya
-- alguna de las tres (mismo criterio que C-04).
DO $$
DECLARE
  o        record;
  v_policy uuid;
BEGIN
  FOR o IN SELECT id FROM fluxion.organizations LOOP
    CONTINUE WHEN EXISTS (
      SELECT 1 FROM fluxion.approval_policies p
       WHERE p.organization_id = o.id
         AND p.object_type = 'document'
         AND p.is_active
         AND p.conditions -> 'template_key' ?| ARRAY['responsible_development', 'responsible_use', 'procedure']
    );

    INSERT INTO fluxion.approval_policies (organization_id, object_type, name, conditions, author_can_approve, is_active, is_default)
    VALUES (o.id, 'document', 'Procedimientos (DP-01)', '{"template_key": ["responsible_development", "responsible_use", "procedure"]}'::jsonb, false, true, true)
    RETURNING id INTO v_policy;

    INSERT INTO fluxion.approval_policy_steps (policy_id, position, approver_type, approver_ref, quorum, allow_delegation, fallback_role)
    VALUES (v_policy, 1, 'role', 'sgai_manager', NULL, true, NULL);
  END LOOP;
END;
$$;
