-- ============================================================================
-- C-09 · Descripción del sistema de gestión (ISO/IEC 42001, §4.4)
-- ============================================================================
-- Tercer documento de la organización, con la mecánica de C-04 y C-07:
--
--   1. La plantilla `aims_description` pasa a ser de la organización, y se
--      rehacen la restricción y los índices que dependen de esa lista.
--   2. Plantilla. El apartado 4 (AI Act, Art. 17) es opcional, y la aplicación
--      solo lo muestra si hay algún sistema de alto riesgo del que la
--      organización es proveedora.
--   3. Política de aprobación: el Responsable del SGAI. Para las organizaciones
--      nuevas y las que ya existen.
--
-- No cambia ningún documento. Se aplica ANTES de desplegar la web. Idempotente.
-- ============================================================================


-- ── 1. Plantillas de la organización ────────────────────────────────────────

CREATE OR REPLACE FUNCTION fluxion.is_org_document_template(p_key text) RETURNS boolean
    LANGUAGE sql IMMUTABLE
    AS $$ SELECT p_key IN ('ai_policy', 'aims_scope', 'aims_description') $$;

ALTER TABLE fluxion.document_templates
  DROP CONSTRAINT IF EXISTS document_templates_key_check;
ALTER TABLE fluxion.document_templates
  ADD CONSTRAINT document_templates_key_check
  CHECK (key IN ('annex_iv', 'model_card', 'fria', 'dpia', 'approval_minutes', 'aisia', 'eu_registry', 'post_market_plan', 'ai_policy', 'aims_scope', 'aims_description'));

-- La restricción y los índices de `documents` usan la función, y una conexión
-- abierta conserva la versión anterior mientras no cambien. Por eso se rehacen:
-- sin esto se podrían crear dos borradores a la vez.
ALTER TABLE fluxion.documents
  DROP CONSTRAINT IF EXISTS chk_documents_organization_scope;
ALTER TABLE fluxion.documents
  ADD CONSTRAINT chk_documents_organization_scope
  CHECK (NOT fluxion.is_org_document_template(template_key) OR ai_system_id IS NULL);

DROP INDEX IF EXISTS fluxion.uq_documents_org_working;
CREATE UNIQUE INDEX uq_documents_org_working
  ON fluxion.documents (organization_id, template_key)
  WHERE fluxion.is_org_document_template(template_key) AND status IN ('draft', 'in_review');

DROP INDEX IF EXISTS fluxion.uq_documents_org_current;
CREATE UNIQUE INDEX uq_documents_org_current
  ON fluxion.documents (organization_id, template_key)
  WHERE fluxion.is_org_document_template(template_key) AND status = 'approved';

COMMENT ON COLUMN fluxion.documents.frozen_data IS
  'Datos que puso la aplicación al enviar el documento a aprobación (C-07, C-09): '
  '{ frozen_at, sections: { "<ref>": texto }, systems: [{ id, name }], '
  'items: { "<ref>": [{ id, label, detail }] }, quality_system }. '
  'NULL en borrador y en los documentos que no los usan.';


-- ── 2. Plantilla ────────────────────────────────────────────────────────────

INSERT INTO fluxion.document_templates
  (organization_id, key, version, title, description, framework, validity_months, sections, is_active)
SELECT
  NULL, 'aims_description', 1,
  'Descripción del sistema de gestión',
  'ISO/IEC 42001, §4.4. Qué procesos forman el sistema de gestión, cómo se relacionan, quién responde de ellos y quién aprueba.',
  'iso42001', 12,
  $json$[
 {"ref": "DES.1", "kind": "heading", "required": true, "source": "manual", "title": "1. Procesos del sistema de gestión", "guidance": "Qué procesos lo forman y cómo encajan."},
 {"ref": "DES.1.1", "kind": "field", "required": true, "source": "manual", "title": "Procesos, entradas, salidas y responsables", "guidance": "Cada proceso necesario para gestionar la IA, lo que recibe, lo que produce y quién responde de él (ISO/IEC 42001, §4.4). El texto de partida describe los que cubre la aplicación: revísalo, adáptalo y añade los tuyos."},
 {"ref": "DES.1.2", "kind": "field", "required": true, "source": "manual", "title": "Interacción entre los procesos", "guidance": "Qué resultado de un proceso usa otro, y qué obliga a volver atrás (ISO/IEC 42001, §4.4)."},
 {"ref": "DES.1.3", "kind": "field", "required": true, "source": "manual", "title": "Procesos externos o de terceros", "guidance": "Procesos del sistema de gestión que hace un proveedor u otra empresa del grupo, y cómo se controlan. Si no hay ninguno, indícalo."},
 {"ref": "DES.2", "kind": "heading", "required": true, "source": "manual", "title": "2. Responsables y decisiones", "guidance": "Quién gobierna el sistema de gestión y quién aprueba."},
 {"ref": "DES.2.1", "kind": "field", "required": true, "source": "derived:org", "title": "Comités", "guidance": "Los comités activos, con sus miembros, su quórum y su periodicidad. Si la organización no tiene comités, explica quién decide en su lugar."},
 {"ref": "DES.2.2", "kind": "field", "required": true, "source": "derived:org", "title": "Responsable del SGAI y funciones designadas", "guidance": "Las personas que ocupan hoy cada función."},
 {"ref": "DES.2.3", "kind": "field", "required": true, "source": "derived:org", "title": "Quién aprueba qué", "guidance": "Las políticas activas de Flujos de aprobación."},
 {"ref": "DES.3", "kind": "heading", "required": true, "source": "manual", "title": "3. Documentos y mejora", "guidance": "En qué se apoya el sistema de gestión y cómo se mantiene al día."},
 {"ref": "DES.3.1", "kind": "field", "required": false, "source": "derived:org", "title": "Documentos de la organización vigentes", "guidance": "Los demás documentos de la organización aprobados."},
 {"ref": "DES.3.2", "kind": "field", "required": true, "source": "manual", "title": "Mantenimiento y mejora", "guidance": "Cómo se revisa el sistema de gestión, cada cuánto y cómo se deciden y se siguen las mejoras (ISO/IEC 42001, §4.4)."},
 {"ref": "DES.4", "kind": "heading", "required": false, "source": "manual", "title": "4. Gestión de la calidad del proveedor", "guidance": "Para los sistemas de alto riesgo de los que la organización es proveedora (AI Act, Art. 17)."},
 {"ref": "DES.4.a", "kind": "field", "required": false, "source": "manual", "title": "Estrategia de cumplimiento", "guidance": "Cómo se asegura el cumplimiento del Reglamento, incluidos la evaluación de la conformidad y la gestión de las modificaciones de los sistemas (AI Act, Art. 17.1.a)."},
 {"ref": "DES.4.b", "kind": "field", "required": false, "source": "manual", "title": "Diseño: técnicas, control y verificación", "guidance": "Técnicas, procedimientos y actuaciones para diseñar los sistemas y para controlar y verificar el diseño (AI Act, Art. 17.1.b)."},
 {"ref": "DES.4.c", "kind": "field", "required": false, "source": "manual", "title": "Desarrollo y control de la calidad", "guidance": "Técnicas, procedimientos y actuaciones para desarrollar los sistemas y para controlar y asegurar su calidad (AI Act, Art. 17.1.c)."},
 {"ref": "DES.4.d", "kind": "field", "required": false, "source": "manual", "title": "Examen, prueba y validación", "guidance": "Qué se comprueba antes, durante y después del desarrollo, y con qué frecuencia (AI Act, Art. 17.1.d)."},
 {"ref": "DES.4.e", "kind": "field", "required": false, "source": "manual", "title": "Especificaciones técnicas y normas", "guidance": "Qué especificaciones y normas se aplican y, si las normas armonizadas no se aplican por completo o no cubren todos los requisitos, cómo se cumplen (AI Act, Art. 17.1.e)."},
 {"ref": "DES.4.f", "kind": "field", "required": false, "source": "manual", "title": "Gestión de los datos", "guidance": "Cómo se obtienen, analizan, etiquetan, almacenan, filtran, agregan y conservan los datos usados para los sistemas (AI Act, Art. 17.1.f)."},
 {"ref": "DES.4.g", "kind": "field", "required": false, "source": "manual", "title": "Gestión de riesgos", "guidance": "El sistema de gestión de riesgos del Art. 9 (AI Act, Art. 17.1.g)."},
 {"ref": "DES.4.h", "kind": "field", "required": false, "source": "manual", "title": "Vigilancia poscomercialización", "guidance": "Cómo se establece, se aplica y se mantiene la vigilancia del Art. 72 (AI Act, Art. 17.1.h)."},
 {"ref": "DES.4.i", "kind": "field", "required": false, "source": "manual", "title": "Notificación de incidentes graves", "guidance": "Los procedimientos para notificar los incidentes graves del Art. 73 (AI Act, Art. 17.1.i)."},
 {"ref": "DES.4.j", "kind": "field", "required": false, "source": "manual", "title": "Comunicación con autoridades y terceros", "guidance": "Cómo se atiende a las autoridades, los organismos notificados, otros operadores, los clientes y las demás partes interesadas (AI Act, Art. 17.1.j)."},
 {"ref": "DES.4.k", "kind": "field", "required": false, "source": "manual", "title": "Conservación de registros", "guidance": "Los sistemas y procedimientos para llevar los registros de toda la documentación pertinente (AI Act, Art. 17.1.k)."},
 {"ref": "DES.4.l", "kind": "field", "required": false, "source": "manual", "title": "Gestión de recursos", "guidance": "Los recursos necesarios, incluida la seguridad del suministro (AI Act, Art. 17.1.l)."},
 {"ref": "DES.4.m", "kind": "field", "required": false, "source": "manual", "title": "Rendición de cuentas", "guidance": "Qué responsabilidades tienen la dirección y el resto del personal en cada uno de los aspectos anteriores (AI Act, Art. 17.1.m)."}
]$json$::jsonb,
  true
WHERE NOT EXISTS (
  SELECT 1 FROM fluxion.document_templates WHERE organization_id IS NULL AND key = 'aims_description' AND version = 1
);


-- ── 3. Política de aprobación ───────────────────────────────────────────────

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
-- la plantilla (mismo criterio que C-04).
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
         AND p.conditions -> 'template_key' ? 'aims_description'
    );

    INSERT INTO fluxion.approval_policies (organization_id, object_type, name, conditions, author_can_approve, is_active, is_default)
    VALUES (o.id, 'document', 'Descripción del sistema de gestión (DP-01)', '{"template_key": ["aims_description"]}'::jsonb, false, true, true)
    RETURNING id INTO v_policy;

    INSERT INTO fluxion.approval_policy_steps (policy_id, position, approver_type, approver_ref, quorum, allow_delegation, fallback_role)
    VALUES (v_policy, 1, 'role', 'sgai_manager', NULL, true, NULL);
  END LOOP;
END;
$$;
