-- ============================================================================
-- C-06 · Contexto y partes interesadas (ISO/IEC 42001, §4.1, §4.2 y §9.3)
-- ============================================================================
--   1. Cuestiones externas e internas (`organization_context_issues`).
--   2. Valoración del cambio climático, una por organización
--      (`organization_climate_assessments`).
--   3. Partes interesadas y sus requisitos (`organization_interested_parties`,
--      `organization_interested_party_requirements`).
--
-- Nada se borra: se cierra con fecha y motivo, para que la revisión por la
-- dirección pueda decir qué ha cambiado. Leen los miembros; escriben quienes
-- redactan los documentos de la organización (`can_edit_org_documents`, C-04).
--
-- Requiere 20261230110000. Aplicar ANTES de desplegar la web. No cambia datos.
-- Idempotente.
-- ============================================================================

BEGIN;

-- ── 1. Cuestiones ───────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS fluxion.organization_context_issues (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id  uuid NOT NULL REFERENCES fluxion.organizations(id) ON DELETE CASCADE,
  kind             text NOT NULL CHECK (kind IN ('external', 'internal')),
  category         text NOT NULL CHECK (category IN (
                     'legal', 'market', 'technology', 'social', 'economic',
                     'governance', 'people', 'resources', 'culture')),
  title            text NOT NULL CHECK (btrim(title) <> ''),
  description      text,
  -- Cómo afecta al sistema de gestión.
  effect           text NOT NULL CHECK (btrim(effect) <> ''),
  owner_profile_id uuid REFERENCES fluxion.profiles(id) ON DELETE SET NULL,
  review_date      date NOT NULL,
  closed_at        timestamptz,
  closed_reason    text,
  created_by       uuid REFERENCES fluxion.profiles(id) ON DELETE SET NULL,
  updated_by       uuid REFERENCES fluxion.profiles(id) ON DELETE SET NULL,
  created_at       timestamptz NOT NULL DEFAULT now(),
  -- Último cambio de contenido; no cuenta el responsable ni la fecha de revisión.
  changed_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT chk_context_issues_closed CHECK ((closed_at IS NULL) = (btrim(coalesce(closed_reason, '')) = ''))
);

CREATE INDEX IF NOT EXISTS idx_context_issues_org ON fluxion.organization_context_issues (organization_id);

COMMENT ON TABLE fluxion.organization_context_issues IS
  'Cuestiones externas e internas que afectan al sistema de gestión (ISO/IEC 42001, §4.1; C-06). Se cierran, no se borran.';


-- ── 2. Cambio climático ─────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS fluxion.organization_climate_assessments (
  organization_id  uuid PRIMARY KEY REFERENCES fluxion.organizations(id) ON DELETE CASCADE,
  relevant         boolean NOT NULL,
  justification    text NOT NULL CHECK (btrim(justification) <> ''),
  review_date      date NOT NULL,
  created_by       uuid REFERENCES fluxion.profiles(id) ON DELETE SET NULL,
  updated_by       uuid REFERENCES fluxion.profiles(id) ON DELETE SET NULL,
  created_at       timestamptz NOT NULL DEFAULT now(),
  changed_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE fluxion.organization_climate_assessments IS
  'Si el cambio climático es una cuestión pertinente para la organización, con su justificación (ISO/IEC 42001, §4.1; C-06).';


-- ── 3. Partes interesadas y requisitos ──────────────────────────────────────

CREATE TABLE IF NOT EXISTS fluxion.organization_interested_parties (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id  uuid NOT NULL REFERENCES fluxion.organizations(id) ON DELETE CASCADE,
  kind             text NOT NULL CHECK (kind IN ('external', 'internal')),
  party_type       text NOT NULL CHECK (party_type IN (
                     'customer', 'affected', 'regulator', 'provider', 'partner',
                     'worker', 'management', 'other')),
  name             text NOT NULL CHECK (btrim(name) <> ''),
  notes            text,
  closed_at        timestamptz,
  closed_reason    text,
  created_by       uuid REFERENCES fluxion.profiles(id) ON DELETE SET NULL,
  updated_by       uuid REFERENCES fluxion.profiles(id) ON DELETE SET NULL,
  created_at       timestamptz NOT NULL DEFAULT now(),
  changed_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_interested_parties_org UNIQUE (id, organization_id),
  CONSTRAINT chk_interested_parties_closed CHECK ((closed_at IS NULL) = (btrim(coalesce(closed_reason, '')) = ''))
);

CREATE INDEX IF NOT EXISTS idx_interested_parties_org ON fluxion.organization_interested_parties (organization_id);

COMMENT ON TABLE fluxion.organization_interested_parties IS
  'Partes interesadas en cómo la organización usa la IA (ISO/IEC 42001, §4.2; C-06). Se cierran, no se borran.';

CREATE TABLE IF NOT EXISTS fluxion.organization_interested_party_requirements (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id  uuid NOT NULL REFERENCES fluxion.organizations(id) ON DELETE CASCADE,
  party_id         uuid NOT NULL,
  requirement      text NOT NULL CHECK (btrim(requirement) <> ''),
  source           text NOT NULL CHECK (source IN ('legal', 'contract', 'expectation', 'internal')),
  -- Null: sin decidir. Con decisión, `treatment` dice cómo se atiende o por qué no.
  addressed        boolean,
  treatment        text,
  closed_at        timestamptz,
  closed_reason    text,
  created_by       uuid REFERENCES fluxion.profiles(id) ON DELETE SET NULL,
  updated_by       uuid REFERENCES fluxion.profiles(id) ON DELETE SET NULL,
  created_at       timestamptz NOT NULL DEFAULT now(),
  changed_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),
  -- La parte es de la misma organización.
  CONSTRAINT fk_party_requirements_party FOREIGN KEY (party_id, organization_id)
    REFERENCES fluxion.organization_interested_parties (id, organization_id) ON DELETE CASCADE,
  CONSTRAINT chk_party_requirements_decision CHECK (addressed IS NULL OR btrim(coalesce(treatment, '')) <> ''),
  CONSTRAINT chk_party_requirements_closed CHECK ((closed_at IS NULL) = (btrim(coalesce(closed_reason, '')) = ''))
);

CREATE INDEX IF NOT EXISTS idx_party_requirements_party ON fluxion.organization_interested_party_requirements (party_id);
CREATE INDEX IF NOT EXISTS idx_party_requirements_org ON fluxion.organization_interested_party_requirements (organization_id);

COMMENT ON TABLE fluxion.organization_interested_party_requirements IS
  'Requisitos de cada parte interesada y si se atienden en el sistema de gestión (ISO/IEC 42001, §4.2; C-06).';


-- ── 4. Fechas y coherencia ──────────────────────────────────────────────────
-- Las fechas las pone la base de datos: de ellas sale lo que se presenta en la
-- revisión por la dirección.

CREATE OR REPLACE FUNCTION fluxion.trg_context_registry() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path = fluxion, pg_temp
    AS $$
DECLARE
  c_gestion constant text[] := ARRAY['owner_profile_id', 'review_date', 'closed_at', 'closed_reason',
                                     'created_by', 'updated_by', 'created_at', 'changed_at', 'updated_at'];
  v_usuario boolean := auth.uid() IS NOT NULL;
  v_new     jsonb := to_jsonb(NEW);
  v_old     jsonb;
  v_cambia  boolean;
BEGIN
  IF v_new ->> 'owner_profile_id' IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM fluxion.profiles p
     WHERE p.id = (v_new ->> 'owner_profile_id')::uuid AND p.organization_id = NEW.organization_id
  ) THEN
    RAISE EXCEPTION 'El responsable no es de la organización.' USING ERRCODE = 'check_violation';
  END IF;

  IF TG_OP = 'INSERT' THEN
    IF v_usuario THEN
      NEW.created_at := now();
      NEW.changed_at := now();
      NEW.updated_at := now();
    END IF;
    RETURN NEW;
  END IF;

  v_old := to_jsonb(OLD);
  IF NEW.organization_id <> OLD.organization_id OR v_new ->> 'party_id' IS DISTINCT FROM v_old ->> 'party_id' THEN
    RAISE EXCEPTION 'No se puede cambiar de organización ni de parte interesada.' USING ERRCODE = 'check_violation';
  END IF;

  v_cambia := (v_new - c_gestion) IS DISTINCT FROM (v_old - c_gestion);
  IF v_cambia AND v_old ->> 'closed_at' IS NOT NULL AND v_new ->> 'closed_at' IS NOT NULL THEN
    RAISE EXCEPTION 'Está cerrada: reábrela para modificarla.' USING ERRCODE = 'check_violation';
  END IF;

  NEW.created_at := OLD.created_at;
  NEW.updated_at := now();
  NEW.changed_at := CASE
    WHEN v_cambia OR (v_old ->> 'closed_at' IS NOT NULL AND v_new ->> 'closed_at' IS NULL) THEN now()
    ELSE OLD.changed_at
  END;
  IF v_new ->> 'closed_at' IS NOT NULL THEN
    NEW.closed_at := CASE WHEN v_old ->> 'closed_at' IS NULL THEN now() ELSE OLD.closed_at END;
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION fluxion.trg_context_registry() FROM PUBLIC;


-- ── 5. RLS ──────────────────────────────────────────────────────────────────

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['organization_context_issues', 'organization_climate_assessments',
                           'organization_interested_parties', 'organization_interested_party_requirements'] LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_context_registry ON fluxion.%I', t);
    EXECUTE format('CREATE TRIGGER trg_context_registry BEFORE INSERT OR UPDATE ON fluxion.%I FOR EACH ROW EXECUTE FUNCTION fluxion.trg_context_registry()', t);

    EXECUTE format('ALTER TABLE fluxion.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('DROP POLICY IF EXISTS %I ON fluxion.%I', t || '_select', t);
    EXECUTE format($p$CREATE POLICY %I ON fluxion.%I FOR SELECT TO authenticated USING (
      organization_id IN (SELECT organization_id FROM fluxion.profiles WHERE user_id = auth.uid()))$p$, t || '_select', t);
    EXECUTE format('DROP POLICY IF EXISTS %I ON fluxion.%I', t || '_insert', t);
    EXECUTE format('CREATE POLICY %I ON fluxion.%I FOR INSERT TO authenticated WITH CHECK (fluxion.can_edit_org_documents(organization_id))', t || '_insert', t);
    EXECUTE format('DROP POLICY IF EXISTS %I ON fluxion.%I', t || '_update', t);
    EXECUTE format('CREATE POLICY %I ON fluxion.%I FOR UPDATE TO authenticated USING (fluxion.can_edit_org_documents(organization_id)) WITH CHECK (fluxion.can_edit_org_documents(organization_id))', t || '_update', t);

    -- Sin borrado: se cierran.
    EXECUTE format('REVOKE ALL ON fluxion.%I FROM anon, authenticated', t);
    EXECUTE format('GRANT SELECT, INSERT, UPDATE ON fluxion.%I TO authenticated', t);
    EXECUTE format('GRANT ALL ON fluxion.%I TO service_role', t);
  END LOOP;
END $$;

COMMIT;

NOTIFY pgrst, 'reload schema';
