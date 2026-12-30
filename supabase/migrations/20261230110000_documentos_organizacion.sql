-- ============================================================================
-- C-04 · Documentos de la organización (ISO/IEC 42001, §7.5)
-- ============================================================================
-- Los documentos con plantilla, aprobación y PDF eran solo de un sistema de IA.
-- Esta migración admite documentos de la organización, empezando por la política
-- de IA (§5.2):
--
--   1. Plantilla `ai_policy`. No lleva sistema.
--   2. Una versión vigente y otra en preparación por organización y plantilla.
--   3. Los redactan y los reabren org_admin, sgai_manager, caio y
--      compliance_analyst; el resto de los miembros solo lee.
--   4. Reabrir no retira la versión vigente: sigue aprobada hasta que se aprueba
--      la nueva. En los expedientes de un sistema no cambia nada.
--   5. Política de aprobación de DP-01: consulta al Comité de IA y aprobación de
--      un Directivo, para las organizaciones nuevas y las que ya existen.
--   6. La bandeja de aprobaciones enlaza a la pantalla del documento.
--
-- No cambia ningún documento. Se aplica ANTES de desplegar la web.
-- Idempotente.
-- ============================================================================


-- ── 1. Plantilla ────────────────────────────────────────────────────────────

ALTER TABLE fluxion.document_templates
  DROP CONSTRAINT IF EXISTS document_templates_key_check;
ALTER TABLE fluxion.document_templates
  ADD CONSTRAINT document_templates_key_check
  CHECK (key IN ('annex_iv', 'model_card', 'fria', 'dpia', 'approval_minutes', 'aisia', 'eu_registry', 'post_market_plan', 'ai_policy'));

ALTER TABLE fluxion.documents
  DROP CONSTRAINT IF EXISTS chk_documents_organization_scope;
ALTER TABLE fluxion.documents
  ADD CONSTRAINT chk_documents_organization_scope
  CHECK (template_key <> 'ai_policy' OR ai_system_id IS NULL);

INSERT INTO fluxion.document_templates
  (organization_id, key, version, title, description, framework, validity_months, sections, is_active)
SELECT
  NULL, 'ai_policy', 1,
  'Política de IA',
  'ISO/IEC 42001, §5.2 y A.2.2 a A.2.4. Lo que la dirección establece sobre el desarrollo y el uso de la IA en la organización.',
  'iso42001', 12,
  $json$[
 {
  "ref": "POL.1",
  "kind": "heading",
  "required": true,
  "source": "manual",
  "title": "1. Propósito y alcance",
  "guidance": "Para qué existe la política y a quién obliga."
 },
 {
  "ref": "POL.1.1",
  "kind": "field",
  "required": true,
  "source": "manual",
  "title": "Propósito",
  "guidance": "Por qué la organización desarrolla, ofrece o usa sistemas de IA y qué busca con esta política. Debe ser adecuada a su actividad (ISO/IEC 42001, §5.2)."
 },
 {
  "ref": "POL.1.2",
  "kind": "field",
  "required": true,
  "source": "manual",
  "title": "Ámbito de aplicación",
  "guidance": "Qué personas, áreas, sistemas de IA y terceros quedan sujetos a la política. Debe ser coherente con el alcance del sistema de gestión."
 },
 {
  "ref": "POL.2",
  "kind": "heading",
  "required": true,
  "source": "manual",
  "title": "2. Principios",
  "guidance": "Cómo se desarrollan y se usan los sistemas de IA en la organización."
 },
 {
  "ref": "POL.2.1",
  "kind": "field",
  "required": true,
  "source": "manual",
  "title": "Principios de desarrollo y uso responsable",
  "guidance": "Principios que guían las decisiones sobre IA, por ejemplo supervisión humana, equidad, transparencia, seguridad y privacidad, y qué significan en la práctica para la organización."
 },
 {
  "ref": "POL.2.2",
  "kind": "field",
  "required": false,
  "source": "manual",
  "title": "Usos no permitidos",
  "guidance": "Usos de la IA que la organización no admite, además de las prácticas que prohíbe la ley."
 },
 {
  "ref": "POL.3",
  "kind": "heading",
  "required": true,
  "source": "manual",
  "title": "3. Compromisos",
  "guidance": "Lo que la dirección se compromete a cumplir."
 },
 {
  "ref": "POL.3.1",
  "kind": "field",
  "required": true,
  "source": "manual",
  "title": "Cumplimiento de los requisitos aplicables",
  "guidance": "Compromiso de cumplir los requisitos legales, contractuales y voluntarios que afectan a los sistemas de IA (ISO/IEC 42001, §5.2)."
 },
 {
  "ref": "POL.3.2",
  "kind": "field",
  "required": true,
  "source": "manual",
  "title": "Mejora continua",
  "guidance": "Compromiso de mejorar de forma continua el sistema de gestión de la IA (ISO/IEC 42001, §5.2)."
 },
 {
  "ref": "POL.4",
  "kind": "heading",
  "required": true,
  "source": "manual",
  "title": "4. Objetivos",
  "guidance": "De dónde salen los objetivos de IA."
 },
 {
  "ref": "POL.4.1",
  "kind": "field",
  "required": true,
  "source": "manual",
  "title": "Marco para los objetivos de IA",
  "guidance": "Criterios para fijar, aprobar y revisar los objetivos de IA. Los objetivos concretos se documentan en la cláusula 6.2."
 },
 {
  "ref": "POL.5",
  "kind": "heading",
  "required": true,
  "source": "manual",
  "title": "5. Aplicación",
  "guidance": "Cómo se lleva a la práctica."
 },
 {
  "ref": "POL.5.1",
  "kind": "field",
  "required": true,
  "source": "manual",
  "title": "Responsabilidades",
  "guidance": "Quién responde de la política y de su aplicación, y a quién se acude ante una duda."
 },
 {
  "ref": "POL.5.2",
  "kind": "field",
  "required": true,
  "source": "manual",
  "title": "Excepciones e incumplimientos",
  "guidance": "Cómo se solicita y se autoriza una excepción, y qué se hace si la política no se cumple."
 },
 {
  "ref": "POL.5.3",
  "kind": "field",
  "required": true,
  "source": "manual",
  "title": "Relación con otras políticas",
  "guidance": "Con qué políticas de la organización se relaciona, como las de seguridad de la información, privacidad, calidad o conducta, y cuál prevalece si hay conflicto (ISO/IEC 42001, A.2.3)."
 },
 {
  "ref": "POL.6",
  "kind": "heading",
  "required": true,
  "source": "manual",
  "title": "6. Comunicación y revisión",
  "guidance": "Cómo se da a conocer la política y cómo se mantiene vigente."
 },
 {
  "ref": "POL.6.1",
  "kind": "field",
  "required": true,
  "source": "manual",
  "title": "Comunicación y disponibilidad",
  "guidance": "Cómo se comunica dentro de la organización y cómo pueden consultarla las partes interesadas (ISO/IEC 42001, §5.2)."
 },
 {
  "ref": "POL.6.2",
  "kind": "field",
  "required": true,
  "source": "manual",
  "title": "Revisión",
  "guidance": "Cada cuánto se revisa, quién la revisa y qué cambios obligan a adelantar la revisión (ISO/IEC 42001, A.2.4)."
 }
]$json$::jsonb,
  true
WHERE NOT EXISTS (
  SELECT 1 FROM fluxion.document_templates WHERE organization_id IS NULL AND key = 'ai_policy' AND version = 1
);


-- ── 2. Una versión vigente y otra en preparación ────────────────────────────

CREATE UNIQUE INDEX IF NOT EXISTS uq_documents_org_working
  ON fluxion.documents (organization_id, template_key)
  WHERE template_key = 'ai_policy' AND status IN ('draft', 'in_review');

CREATE UNIQUE INDEX IF NOT EXISTS uq_documents_org_current
  ON fluxion.documents (organization_id, template_key)
  WHERE template_key = 'ai_policy' AND status = 'approved';

/** Al aprobarse una versión, la vigente queda sustituida en la misma operación. */
CREATE OR REPLACE FUNCTION fluxion.trg_document_org_current() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path = fluxion, pg_temp
    AS $$
BEGIN
  IF NEW.template_key <> 'ai_policy' OR NEW.status IS NOT DISTINCT FROM OLD.status THEN
    RETURN NEW;
  END IF;

  IF NEW.status = 'approved' THEN
    UPDATE fluxion.documents
       SET status = 'superseded', updated_at = now()
     WHERE organization_id = NEW.organization_id
       AND template_key = NEW.template_key
       AND status = 'approved'
       AND id <> NEW.id;
  ELSIF NEW.status = 'superseded' AND auth.uid() IS NOT NULL THEN
    RAISE EXCEPTION 'La versión vigente solo se sustituye al aprobar otra.'
      USING ERRCODE = 'check_violation';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_document_org_current ON fluxion.documents;
CREATE TRIGGER trg_document_org_current
  BEFORE UPDATE OF status ON fluxion.documents
  FOR EACH ROW EXECUTE FUNCTION fluxion.trg_document_org_current();


-- ── 3. Quién los redacta ────────────────────────────────────────────────────

/** ¿Puede quien llama redactar los documentos de esta organización? */
CREATE OR REPLACE FUNCTION fluxion.can_edit_org_documents(p_organization_id uuid) RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path = fluxion, pg_temp
    AS $$
  SELECT EXISTS (
    SELECT 1 FROM fluxion.profiles p
     WHERE p.user_id = auth.uid()
       AND p.organization_id = p_organization_id
       AND p.roles && ARRAY['org_admin', 'sgai_manager', 'caio', 'compliance_analyst']::fluxion.org_role[]
  );
$$;

REVOKE ALL ON FUNCTION fluxion.can_edit_org_documents(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION fluxion.can_edit_org_documents(uuid) TO authenticated, service_role;

-- Restrictivas: se suman a las que ya exigen ser miembro. Los documentos de un
-- sistema no cambian.
DROP POLICY IF EXISTS documents_org_insert ON fluxion.documents;
CREATE POLICY documents_org_insert ON fluxion.documents
  AS RESTRICTIVE FOR INSERT TO authenticated
  WITH CHECK (ai_system_id IS NOT NULL OR fluxion.can_edit_org_documents(organization_id));

DROP POLICY IF EXISTS documents_org_update ON fluxion.documents;
CREATE POLICY documents_org_update ON fluxion.documents
  AS RESTRICTIVE FOR UPDATE TO authenticated
  USING (ai_system_id IS NOT NULL OR fluxion.can_edit_org_documents(organization_id))
  WITH CHECK (ai_system_id IS NOT NULL OR fluxion.can_edit_org_documents(organization_id));


-- ── 4. Reabrir ──────────────────────────────────────────────────────────────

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

  IF v_doc.template_key = 'ai_policy' THEN
    -- La vigente sigue aprobada hasta que se aprueba la nueva.
    IF EXISTS (
      SELECT 1 FROM fluxion.documents d
       WHERE d.organization_id = v_doc.organization_id
         AND d.template_key = v_doc.template_key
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
    status, content, created_by, version, previous_id
  ) VALUES (
    v_doc.organization_id, v_doc.ai_system_id, v_doc.template_key, v_doc.template_version, v_doc.title,
    'draft', v_doc.content, v_perfil, v_doc.version + 1, v_doc.id
  )
  RETURNING id INTO v_nuevo;

  RETURN v_nuevo;
END;
$$;


-- ── 5. Política de aprobación (DP-01) ───────────────────────────────────────

CREATE OR REPLACE FUNCTION fluxion.add_default_consultations(p_policy_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER
SET search_path = fluxion, public
AS $$
DECLARE
  v_pol  record;
  v_tipo text;
  v_ref  text;
  v_cond jsonb := '{}'::jsonb;
BEGIN
  SELECT id, object_type::text AS object_type, conditions INTO v_pol
    FROM fluxion.approval_policies WHERE id = p_policy_id AND is_default;
  IF v_pol.id IS NULL THEN RETURN; END IF;

  IF v_pol.object_type = 'document' AND v_pol.conditions -> 'template_key' ?| ARRAY['fria', 'dpia', 'aisia'] THEN
    v_tipo := 'role'; v_ref := 'dpo';
  ELSIF v_pol.object_type = 'document' AND v_pol.conditions -> 'template_key' ? 'ai_policy' THEN
    v_tipo := 'committee_type'; v_ref := 'ai_committee';
  ELSIF v_pol.object_type = 'treatment_plan' AND v_pol.conditions -> 'approval_level' ?| ARRAY['level_1', 'level_2'] THEN
    v_tipo := 'function'; v_ref := 'ciso';
    v_cond := '{"has_security_controls": ["true"]}'::jsonb;
  ELSE
    RETURN;
  END IF;

  -- Ya añadida, o la política se ha editado (más de un paso): no se toca.
  IF (SELECT count(*) FROM fluxion.approval_policy_steps WHERE policy_id = p_policy_id) <> 1 THEN
    RETURN;
  END IF;

  UPDATE fluxion.approval_policy_steps SET position = position + 1 WHERE policy_id = p_policy_id;
  INSERT INTO fluxion.approval_policy_steps
    (policy_id, position, approver_type, approver_ref, quorum, allow_delegation, kind, condition)
  VALUES
    (p_policy_id, 1, v_tipo::fluxion.approval_approver_type, v_ref, NULL, true, 'consultation', v_cond);
END;
$$;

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

-- Las organizaciones que ya existen: salvo que alguna política activa nombre ya
-- la plantilla. Una política general de documentos no la sustituye, porque se
-- configuró cuando la política de IA no existía; la más específica gana.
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
         AND p.conditions -> 'template_key' ? 'ai_policy'
    );

    INSERT INTO fluxion.approval_policies (organization_id, object_type, name, conditions, author_can_approve, is_active, is_default)
    VALUES (o.id, 'document', 'Política de IA (DP-01)', '{"template_key": ["ai_policy"]}'::jsonb, false, true, true)
    RETURNING id INTO v_policy;

    INSERT INTO fluxion.approval_policy_steps (policy_id, position, approver_type, approver_ref, quorum, allow_delegation, fallback_role)
    VALUES (v_policy, 1, 'role', 'executive', NULL, true, NULL);

    PERFORM fluxion.add_default_consultations(v_policy);
  END LOOP;
END;
$$;


-- ── 6. Enlace desde la bandeja de aprobaciones ──────────────────────────────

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
    WHEN 'document' THEN (
      SELECT d.title FROM fluxion.documents d WHERE d.id = r.object_id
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
                  WHEN d.template_key = 'ai_policy'
                  THEN '/plantillas/sgai-iso42001/documentos/' || d.template_key END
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

GRANT SELECT ON fluxion.v_approval_requests TO authenticated, service_role;
