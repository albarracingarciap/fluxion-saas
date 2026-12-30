-- ============================================================================
-- C-05 · Estado «Sustituida» de las evidencias
-- ============================================================================
-- Al aprobarse una versión nueva de un documento de la organización (Política
-- de IA), el PDF de la anterior se conserva pero deja de contar como evidencia
-- vigente. «Válida» sería falso y «Caducada» contaría como un problema.
--
--   1. `system_evidences.status` admite `superseded`.
--   2. El historial de versiones registra el cambio (`change_type = 'superseded'`).
--   3. Un usuario no puede poner ni quitar ese estado, ni modificar una
--      evidencia sustituida: lo pone la aplicación con el rol de servicio.
--
-- Aplicar ANTES de desplegar la web. No cambia datos. Idempotente.
-- ============================================================================

BEGIN;

ALTER TABLE fluxion.system_evidences DROP CONSTRAINT IF EXISTS chk_system_evidences_status;
ALTER TABLE fluxion.system_evidences ADD CONSTRAINT chk_system_evidences_status
  CHECK (status = ANY (ARRAY['draft', 'valid', 'expired', 'pending_review', 'rejected', 'superseded']));

ALTER TABLE fluxion.system_evidence_versions DROP CONSTRAINT IF EXISTS system_evidence_versions_change_type_check;
ALTER TABLE fluxion.system_evidence_versions ADD CONSTRAINT system_evidence_versions_change_type_check CHECK (
  change_type = ANY (ARRAY['edit', 'review_requested', 'approved', 'rejected', 'reopened', 'created', 'expired', 'superseded'])
);

CREATE OR REPLACE FUNCTION fluxion.trg_evidence_versions() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path = fluxion, pg_temp
    AS $$
DECLARE
  v_actor  uuid;
  v_tipo   text;
  v_src    fluxion.system_evidences;
  v_cambia boolean;
BEGIN
  SELECT p.id INTO v_actor
  FROM fluxion.profiles p
  WHERE p.user_id = auth.uid()
    AND p.organization_id = NEW.organization_id;

  IF TG_OP = 'INSERT' THEN
    v_tipo := 'created';
    v_src  := NEW;
  ELSE
    v_cambia :=
         NEW.title            IS DISTINCT FROM OLD.title
      OR NEW.description      IS DISTINCT FROM OLD.description
      OR NEW.evidence_type    IS DISTINCT FROM OLD.evidence_type
      OR NEW.external_url     IS DISTINCT FROM OLD.external_url
      OR NEW.storage_path     IS DISTINCT FROM OLD.storage_path
      OR NEW.version          IS DISTINCT FROM OLD.version
      OR NEW.issued_at        IS DISTINCT FROM OLD.issued_at
      OR NEW.expires_at       IS DISTINCT FROM OLD.expires_at;

    IF NEW.status IS NOT DISTINCT FROM OLD.status AND NOT v_cambia THEN
      RETURN NEW;  -- etiquetas, responsable, notas sueltas: no es una versión
    END IF;

    v_tipo := CASE
      WHEN NEW.status IS NOT DISTINCT FROM OLD.status                 THEN 'edit'
      WHEN NEW.status = 'pending_review'                              THEN 'review_requested'
      WHEN NEW.status = 'valid'                                       THEN 'approved'
      WHEN NEW.status = 'rejected'                                    THEN 'rejected'
      WHEN NEW.status = 'expired'                                     THEN 'expired'
      WHEN NEW.status = 'superseded'                                  THEN 'superseded'
      WHEN NEW.status = 'draft' AND OLD.status = 'rejected' AND NOT v_cambia THEN 'reopened'
      ELSE 'edit'
    END;
    v_src := OLD;
  END IF;

  INSERT INTO fluxion.system_evidence_versions (
    evidence_id, changed_by, change_type,
    title, description, evidence_type, status, external_url, storage_path,
    version, issued_at, expires_at, validation_notes
  ) VALUES (
    NEW.id, v_actor, v_tipo,
    v_src.title, v_src.description, v_src.evidence_type, v_src.status, v_src.external_url, v_src.storage_path,
    v_src.version, v_src.issued_at, v_src.expires_at, v_src.validation_notes
  );

  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION fluxion.trg_evidence_review_rules() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path = fluxion, pg_temp
    AS $$
DECLARE
  v_uid   uuid := auth.uid();
BEGIN
  -- Escrituras del sistema (service role, tareas programadas, migraciones).
  IF v_uid IS NULL THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    IF NEW.status NOT IN ('draft', 'pending_review') THEN
      RAISE EXCEPTION 'Una evidencia nueva entra en borrador o pendiente de revisión; se valida con la revisión.'
        USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
  END IF;

  -- C-05: lo sustituido se conserva tal como estaba.
  IF OLD.status = 'superseded' THEN
    RAISE EXCEPTION 'La evidencia está sustituida por una versión más reciente y no se modifica.'
      USING ERRCODE = 'check_violation';
  END IF;

  IF NEW.status IS NOT DISTINCT FROM OLD.status THEN
    RETURN NEW;
  END IF;

  -- Transiciones del ciclo. «→ draft» desde válida, caducada o pendiente es la
  -- vuelta a borrador al modificar su contenido.
  IF NOT (
       (OLD.status IN ('draft', 'rejected') AND NEW.status = 'pending_review')
    OR (OLD.status = 'pending_review'        AND NEW.status IN ('valid', 'rejected'))
    OR (OLD.status IN ('rejected', 'valid', 'expired', 'pending_review') AND NEW.status = 'draft')
  ) THEN
    RAISE EXCEPTION 'La evidencia no puede pasar de «%» a «%»: el estado solo cambia con el ciclo de revisión.',
      OLD.status, NEW.status
      USING ERRCODE = 'check_violation';
  END IF;

  -- B11g: aprobar o rechazar se decide en Flujos de aprobación; lo aplica su
  -- efecto con el rol de servicio (sin usuario, arriba).
  IF NEW.status IN ('valid', 'rejected') THEN
    RAISE EXCEPTION 'La evidencia se aprueba o rechaza en Aprobaciones.'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  RETURN NEW;
END;
$$;

COMMIT;
