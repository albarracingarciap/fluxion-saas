'use client';

import { useEffect, useMemo, useRef, useState, useTransition } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { CheckCircle2 } from 'lucide-react';

import type {
  TreatmentOption,
  TreatmentPlanData,
} from '@/lib/fmea/treatment-plan';
import type { TaskStatus } from '@/lib/tasks/types';
import {
  buildInitialActions,
  getAnnexFacts,
  getComparableActionSignature,
  getDaysFromToday,
  getProjectedZone,
  type EditableTreatmentAction,
} from '@/lib/fmea/treatment-plan-utils';
import { PlanProgressPanel } from './plan-progress-panel';
import { ApprovalReviewPanel } from './approval-review-panel';
import { PlanStatsBar } from './plan-stats-bar';
import { ActionsGroupSection } from './actions-group-section';
import { PlanHeader } from './plan-header';
import { PlanWarningBanners } from './plan-warning-banners';
import { PlanResidualPanel } from './plan-residual-panel';
import { BulkActionBar } from './bulk-action-bar';
import { RecordResidualModal } from './record-residual-modal';
import { BulkAssignActionsModal } from './bulk-assign-actions-modal';
import { BulkSetDueDateModal } from './bulk-set-duedate-modal';
import { BulkChangeOptionModal } from './bulk-change-option-modal';
import { exportTreatmentActionsCsv } from '@/lib/treatment-plans/csv';
import { PlanHistoryTab } from './plan-history-tab'
import { PlanAnnexTab } from './plan-annex-tab';
import { annexComparison } from '@/lib/soa/annex-comparison';
import { ReviewAcceptanceModal } from './review-acceptance-modal';
import { EvaluationVersionBar } from '../../evaluation-version-bar';

import {
  saveTreatmentActionDecision,
  saveTreatmentPlanBatchDraft,
  saveTreatmentPlanDraft,
  submitTreatmentPlanForApproval,
  updateLinkedTaskStatusAction,
} from './actions';

/** Acciones con cambios respecto a lo guardado, en el formato del borrador por lotes. */
function buildDirtyActionPayload(actions: EditableTreatmentAction[], savedActions: EditableTreatmentAction[]) {
  const savedMap = new Map(savedActions.map((action) => [action.id, getComparableActionSignature(action)]));
  return actions
    .filter((action) => savedMap.get(action.id) !== getComparableActionSignature(action))
    .map((action) => ({
      actionId: action.id,
      option: action.option,
      ownerId: action.owner_id,
      dueDate: action.due_date,
      justification: action.justification,
      sResidualTarget: action.s_residual_target,
      controlTemplateId: action.control_template_id,
      customControlTitle: action.control_template_id ? null : action.custom_control_title,
      customControlDescription: action.control_template_id ? null : action.custom_control_description,
      customControlAnnexCodes: action.control_template_id ? [] : action.custom_control_annex_codes,
      reviewDueDate: action.review_due_date,
    }));
}

export function TreatmentPlanClient({ data }: { data: TreatmentPlanData }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [actions, setActions] = useState<EditableTreatmentAction[]>(() => buildInitialActions(data.actions));
  const [savedActions, setSavedActions] = useState<EditableTreatmentAction[]>(() => buildInitialActions(data.actions));
  const [expandedActionId, setExpandedActionId] = useState<string | null>(() => {
    const requestedActionId = searchParams.get('action');
    if (requestedActionId && data.actions.some((action) => action.id === requestedActionId)) {
      return requestedActionId;
    }
    return data.actions[0]?.id ?? null;
  });
  const [planNotes, setPlanNotes] = useState(data.plan.residual_risk_notes ?? '');
  const [savedNotes, setSavedNotes] = useState(data.plan.residual_risk_notes ?? '');
  const [annexConclusion, setAnnexConclusion] = useState(data.plan.annex_a_conclusion ?? '');
  const [savedConclusion, setSavedConclusion] = useState(data.plan.annex_a_conclusion ?? '');
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [justSubmitted, setJustSubmitted] = useState(false);
  const [savingActionId, setSavingActionId] = useState<string | null>(null);
  const [isSavingAction, startSavingAction] = useTransition();
  const [isSavingDraft, startSavingDraft] = useTransition();
  const [isSubmittingPlan, startSubmittingPlan] = useTransition();
  const [controlResolutionByAction, setControlResolutionByAction] = useState<
    Record<string, 'linked' | 'created' | null>
  >({});
  const [taskStatuses, setTaskStatuses] = useState<Record<string, TaskStatus>>(() => {
    const map: Record<string, TaskStatus> = {};
    for (const action of data.actions) {
      if (action.task_id && action.task_status) {
        map[action.task_id] = action.task_status as TaskStatus;
      }
    }
    return map;
  });
  const [updatingTaskId, setUpdatingTaskId] = useState<string | null>(null);
  const [, startTaskTransition] = useTransition();
  const autosaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [selectedActionIds, setSelectedActionIds] = useState<Set<string>>(() => new Set());
  type ActionFilter = 'overdue' | 'due_soon' | 'slippage' | null;
  const [activeFilter, setActiveFilter] = useState<ActionFilter>(null);
  type BulkModal = 'assign' | 'duedate' | 'option' | null;
  const [bulkModal, setBulkModal] = useState<BulkModal>(null);
  type PlanTab = 'acciones' | 'anexo' | 'historial';
  const [activeTab, setActiveTab] = useState<PlanTab>('acciones');
  const [reviewingActionId, setReviewingActionId] = useState<string | null>(null);

  const [pendingResidual, setPendingResidual] = useState<{
    taskId: string | null
    action: EditableTreatmentAction
    previousStatus: TaskStatus
  } | null>(null);

  const tabsRef = useRef<HTMLDivElement | null>(null);
  const submitNoticeRef = useRef<HTMLDivElement | null>(null);
  const showSubmitNotice = justSubmitted && data.plan.status === 'in_review';
  useEffect(() => {
    if (showSubmitNotice) submitNoticeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [showSubmitNotice]);

  const readOnly = data.read_only || data.plan.status !== 'draft';
  const isExecutiveApproval = data.plan.approval_level === 'level_3';
  const projectedZone = useMemo(
    () => getProjectedZone(actions, data.system.aiact_risk_level),
    [actions, data.system.aiact_risk_level]
  );
  const definedCount = actions.filter((action) => action.option !== null).length;
  const pendingCount = actions.length - definedCount;
  const hasUnsavedNotes = planNotes.trim() !== savedNotes.trim() || annexConclusion.trim() !== savedConclusion.trim();
  const annex = useMemo(
    () => (data.annex_context ? annexComparison(data.annex_context, getAnnexFacts(actions)) : null),
    [actions, data.annex_context]
  );
  const hasUnsavedActionChanges = useMemo(() => {
    if (actions.length !== savedActions.length) return true;
    const savedMap = new Map(savedActions.map((action) => [action.id, getComparableActionSignature(action)]));
    return actions.some((action) => savedMap.get(action.id) !== getComparableActionSignature(action));
  }, [actions, savedActions]);
  const hasPendingLocalChanges = hasUnsavedNotes || hasUnsavedActionChanges;
  const incompleteActionCount = useMemo(
    () =>
      actions.filter((action) => {
        if (!action.option) return false;
        if (!action.owner_id || !action.due_date) return true;
        if (action.due_date > data.plan.deadline) return true;
        if (action.option === 'mitigar') {
          return !action.control_id || action.s_residual_target === null;
        }
        if (action.option === 'aceptar') {
          return (action.justification?.trim().length ?? 0) < 100 || !action.review_due_date;
        }
        if (['transferir', 'evitar', 'diferir'].includes(action.option)) {
          if ((action.justification?.trim().length ?? 0) < 50) return true;
          if (action.option === 'diferir' && !action.review_due_date) return true;
          if (
            action.option === 'diferir' &&
            (getDaysFromToday(action.due_date) ?? 0) > 90 &&
            (action.justification?.trim().length ?? 0) < 100
          ) {
            return true;
          }
          return false;
        }
        return false;
      }).length,
    [actions, data.plan.deadline]
  );
  const efficacyKpis = useMemo(() => {
    const TERMINAL = new Set(['completed', 'accepted', 'cancelled']);
    const activeActions = actions.filter((a) => !TERMINAL.has(a.status));
    const overdueCount = activeActions.filter((a) => a.sla_status === 'overdue').length;
    const dueSoonCount = activeActions.filter((a) => a.sla_status === 'due_soon').length;
    const overduePercent = activeActions.length > 0
      ? Math.round((overdueCount / activeActions.length) * 100)
      : null;

    const completedMitigar = actions.filter(
      (a) => a.option === 'mitigar' && a.status === 'completed'
    );
    const slippageCount = completedMitigar.filter(
      (a) => a.s_residual_achieved === null ||
        (a.s_residual_target !== null && a.s_residual_achieved > a.s_residual_target)
    ).length;
    const slippageRate = completedMitigar.length > 0
      ? Math.round((slippageCount / completedMitigar.length) * 100)
      : null;

    const completedWithDates = actions.filter(
      (a) => a.status === 'completed' && a.completed_at && a.created_at
    );
    const daysToCloseValues = completedWithDates.map((a) =>
      Math.max(0, Math.ceil(
        (new Date(a.completed_at!).getTime() - new Date(a.created_at).getTime()) /
        (1000 * 60 * 60 * 24)
      ))
    );
    let medianDaysToClose: number | null = null;
    if (daysToCloseValues.length > 0) {
      const sorted = [...daysToCloseValues].sort((x, y) => x - y);
      const mid = Math.floor(sorted.length / 2);
      medianDaysToClose = sorted.length % 2 === 0
        ? Math.round((sorted[mid - 1] + sorted[mid]) / 2)
        : sorted[mid];
    }

    return { overdueCount, dueSoonCount, overduePercent, slippageRate, medianDaysToClose };
  }, [actions]);

  const submitBlocked = pendingCount > 0 || incompleteActionCount > 0;
  const submitTitle =
    pendingCount > 0
      ? `Quedan ${pendingCount} acciones sin definir antes del envío.`
      : incompleteActionCount > 0
        ? `Hay ${incompleteActionCount} acciones incompletas o inconsistentes que debes revisar antes del envío.`
        : undefined;

  const groupedActions = useMemo(() => {
    const groups = [
      {
        id: 'zona_i',
        label: 'Tratamiento crítico · Severidad 9',
        items: actions.filter((action) => action.s_actual_at_creation === 9),
      },
      {
        id: 'zona_ii',
        label: 'Tratamiento prioritario · Severidad 8',
        items: actions.filter((action) => action.s_actual_at_creation === 8),
      },
      {
        id: 'zona_iii',
        label: 'Tratamiento relevante · Severidad 7',
        items: actions.filter((action) => action.s_actual_at_creation === 7),
      },
    ];

    return groups.filter((group) => group.items.length > 0);
  }, [actions]);

  const filteredGroupedActions = useMemo(() => {
    if (!activeFilter) return groupedActions;
    return groupedActions
      .map((group) => ({
        ...group,
        items: group.items.filter((action) => {
          if (activeFilter === 'overdue') return action.sla_status === 'overdue';
          if (activeFilter === 'due_soon') return action.sla_status === 'due_soon';
          if (activeFilter === 'slippage') {
            return (
              action.option === 'mitigar' &&
              action.status === 'completed' &&
              (action.s_residual_achieved === null ||
                (action.s_residual_target !== null && action.s_residual_achieved > action.s_residual_target))
            );
          }
          return true;
        }),
      }))
      .filter((group) => group.items.length > 0);
  }, [groupedActions, activeFilter]);

  const slippageCount = useMemo(
    () =>
      actions.filter(
        (a) =>
          a.option === 'mitigar' &&
          a.status === 'completed' &&
          (a.s_residual_achieved === null ||
            (a.s_residual_target !== null && a.s_residual_achieved > a.s_residual_target))
      ).length,
    [actions]
  );

  useEffect(() => {
    const requestedActionId = searchParams.get('action');
    if (requestedActionId && actions.some((action) => action.id === requestedActionId)) {
      setExpandedActionId(requestedActionId);
      return;
    }

    if (expandedActionId && actions.some((action) => action.id === expandedActionId)) {
      return;
    }

    setExpandedActionId(actions[0]?.id ?? null);
  }, [searchParams, actions, expandedActionId]);

  const draftSyncLabel = isSavingDraft || isSavingAction || isSubmittingPlan
    ? 'Guardando…'
    : hasPendingLocalChanges
      ? 'Cambios pendientes'
      : 'Borrador sincronizado';

  useEffect(() => {
    if (readOnly || !hasPendingLocalChanges || isSavingDraft || isSavingAction || isSubmittingPlan) {
      if (autosaveTimerRef.current) {
        clearTimeout(autosaveTimerRef.current);
        autosaveTimerRef.current = null;
      }
      return;
    }

    autosaveTimerRef.current = setTimeout(() => {
      startSavingDraft(async () => {
        const result = await saveTreatmentPlanBatchDraft({
          aiSystemId: data.system.id,
          evaluationId: data.evaluation.id,
          notes: planNotes,
          annexConclusion,
          actions: buildDirtyActionPayload(actions, savedActions),
        });

        if (result?.error) {
          setGlobalError(result.error);
          return;
        }

        setSavedNotes(planNotes);
        setSavedConclusion(annexConclusion);
        setSavedActions(actions);
      });
    }, 30000);

    return () => {
      if (autosaveTimerRef.current) {
        clearTimeout(autosaveTimerRef.current);
        autosaveTimerRef.current = null;
      }
    };
  }, [
    actions,
    annexConclusion,
    data.evaluation.id,
    data.system.id,
    hasPendingLocalChanges,
    isSavingAction,
    isSavingDraft,
    isSubmittingPlan,
    planNotes,
    readOnly,
    savedActions,
    startSavingDraft,
  ]);

  useEffect(() => {
    if (readOnly || !hasPendingLocalChanges) return;

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasPendingLocalChanges, readOnly]);

  function handleTaskStatusChange(taskId: string, newStatus: TaskStatus) {
    const previous = taskStatuses[taskId];
    const linkedAction = actions.find((a) => a.task_id === taskId);

    // Intercept: mitigar action closing → ask for s_residual_achieved first
    if (newStatus === 'done' && linkedAction?.option === 'mitigar') {
      setTaskStatuses((prev) => ({ ...prev, [taskId]: newStatus }));
      setPendingResidual({ taskId, action: linkedAction, previousStatus: previous ?? 'todo' });
      return;
    }

    setTaskStatuses((prev) => ({ ...prev, [taskId]: newStatus }));
    setUpdatingTaskId(taskId);
    startTaskTransition(async () => {
      const res = await updateLinkedTaskStatusAction(
        taskId,
        newStatus,
        data.system.id,
        data.evaluation.id,
      );
      if ('error' in res) {
        setTaskStatuses((prev) => ({ ...prev, [taskId]: previous ?? 'todo' }));
      }
      setUpdatingTaskId(null);
    });
  }

  function toggleActionSelection(actionId: string) {
    setSelectedActionIds((current) => {
      const next = new Set(current);
      if (next.has(actionId)) next.delete(actionId);
      else next.add(actionId);
      return next;
    });
  }

  function toggleGroupSelection(groupActionIds: string[]) {
    setSelectedActionIds((current) => {
      const next = new Set(current);
      const allSelected = groupActionIds.length > 0 && groupActionIds.every((id) => next.has(id));
      if (allSelected) {
        groupActionIds.forEach((id) => next.delete(id));
      } else {
        groupActionIds.forEach((id) => next.add(id));
      }
      return next;
    });
  }

  function clearSelection() {
    setSelectedActionIds(new Set());
  }

  function patchAction(actionId: string, updater: (action: EditableTreatmentAction) => EditableTreatmentAction) {
    setActions((current) => current.map((action) => (action.id === actionId ? updater(action) : action)));
  }

  function handleSelectOption(actionId: string, option: TreatmentOption) {
    patchAction(actionId, (current) => ({
      ...current,
      option,
      s_residual_target:
        option === 'mitigar'
          ? current.s_residual_target ?? Math.max(current.s_actual_at_creation - 2, 1)
          : null,
      control_template_id: option === 'mitigar' ? current.control_template_id : null,
      custom_control_title: option === 'mitigar' ? current.custom_control_title : null,
      custom_control_description: option === 'mitigar' ? current.custom_control_description : null,
      custom_control_annex_codes: option === 'mitigar' ? current.custom_control_annex_codes : [],
      control_id: option === 'mitigar' ? current.control_id : null,
      review_due_date: option === 'aceptar' || option === 'diferir' ? current.review_due_date : null,
    }));
  }

  function handleSaveDraft() {
    setGlobalError(null);

    startSavingDraft(async () => {
      // Antes este botón solo guardaba las notas y la zona, aunque la vista daba
      // las decisiones por guardadas (R7). Ahora guarda también las acciones
      // modificadas, igual que el autoguardado.
      const dirty = buildDirtyActionPayload(actions, savedActions);
      if (dirty.length > 0) {
        const batch = await saveTreatmentPlanBatchDraft({
          aiSystemId: data.system.id,
          evaluationId: data.evaluation.id,
          notes: planNotes,
          annexConclusion,
          actions: dirty,
        });
        if (batch?.error) {
          setGlobalError(batch.error);
          return;
        }
      }

      const result = await saveTreatmentPlanDraft({
        aiSystemId: data.system.id,
        evaluationId: data.evaluation.id,
        notes: planNotes,
        annexConclusion,
      });

      if (result?.error) {
        setGlobalError(result.error);
        return;
      }

      setSavedNotes(planNotes);
      setSavedConclusion(annexConclusion);
      setSavedActions(actions);
    });
  }

  function handleSaveAction(action: EditableTreatmentAction) {
    if (!action.option) {
      setGlobalError('Selecciona una opción de tratamiento antes de guardar la acción.');
      return;
    }

    setGlobalError(null);
    setSavingActionId(action.id);

    startSavingAction(async () => {
      const result = await saveTreatmentActionDecision({
        aiSystemId: data.system.id,
        evaluationId: data.evaluation.id,
        actionId: action.id,
        option: action.option!,
        ownerId: action.owner_id,
        dueDate: action.due_date,
        justification: action.justification,
        sResidualTarget: action.s_residual_target,
        controlTemplateId: action.control_template_id,
        customControlTitle: action.control_template_id ? null : action.custom_control_title,
        customControlDescription: action.control_template_id ? null : action.custom_control_description,
        customControlAnnexCodes: action.control_template_id ? [] : action.custom_control_annex_codes,
        reviewDueDate: action.review_due_date,
      });

      setSavingActionId(null);

      if (result?.error) {
        setGlobalError(result.error);
        return;
      }

      // La base de datos crea la tarea de la acción al decidir la opción (B03).
      const createdTaskId = result && 'taskId' in result ? result.taskId ?? null : null;
      if (createdTaskId) {
        setTaskStatuses((prev) => (prev[createdTaskId] ? prev : { ...prev, [createdTaskId]: 'todo' }));
      }
      patchAction(action.id, (current) => ({
        ...current,
        task_id: createdTaskId ?? current.task_id,
        task_status: createdTaskId && !current.task_id ? 'todo' : current.task_status,
        control_id: result?.controlId ?? current.control_id,
        control_refs: current.control_refs.map((ref) =>
          ref.control_template_id === current.control_template_id && result?.controlId
            ? {
                ...ref,
                existing_control_id: result.controlId,
                existing_control_status: ref.existing_control_status ?? 'planned',
              }
            : ref
        ),
      }));
      setControlResolutionByAction((current) => ({
        ...current,
        [action.id]: result?.controlResolution ?? null,
      }));
      setSavedActions((current) =>
        current.map((row) =>
          row.id === action.id
            ? {
                ...row,
                ...action,
                control_id: result?.controlId ?? row.control_id,
                control_refs: row.control_refs.map((ref) =>
                  ref.control_template_id === action.control_template_id && result?.controlId
                    ? {
                        ...ref,
                        existing_control_id: result.controlId,
                        existing_control_status: ref.existing_control_status ?? 'planned',
                      }
                    : ref
                ),
              }
            : row
        )
      );
    });
  }

  function handleSubmitPlan() {
    setGlobalError(null);

    // La referencia del acta ya no se teclea: la genera la aprobación (B11e).
    startSubmittingPlan(async () => {
      // Lo escrito y aún sin guardar también se envía: después ya no se puede editar.
      if (hasPendingLocalChanges) {
        const saved = await saveTreatmentPlanBatchDraft({
          aiSystemId: data.system.id,
          evaluationId: data.evaluation.id,
          notes: planNotes,
          annexConclusion,
          actions: buildDirtyActionPayload(actions, savedActions),
        });
        if (saved?.error) {
          setGlobalError(saved.error);
          return;
        }
        setSavedNotes(planNotes);
        setSavedConclusion(annexConclusion);
        setSavedActions(actions);
      }

      const result = await submitTreatmentPlanForApproval({
        aiSystemId: data.system.id,
        evaluationId: data.evaluation.id,
      });

      if (result?.error) {
        setGlobalError(result.error);
        return;
      }

      setJustSubmitted(true);
      router.refresh();
    });
  }

  return (
    <div className="max-w-[1500px] mx-auto w-full animate-[fadein_0.35s_ease] pb-10">
      <PlanHeader
        systemName={data.system.name}
        systemId={data.system.id}
        systemInternalId={data.system.internal_id}
        evaluationId={data.evaluation.id}
        evaluationVersion={data.evaluation.version}
        planCode={data.plan.code}
        readOnly={readOnly}
        isSavingDraft={isSavingDraft}
        isSubmittingPlan={isSubmittingPlan}
        hasPendingLocalChanges={hasPendingLocalChanges}
        submitBlocked={submitBlocked}
        submitTitle={submitTitle}
        isExecutiveApproval={isExecutiveApproval}
        draftSyncLabel={draftSyncLabel}
        hasActions={actions.length > 0}
        onSaveDraft={handleSaveDraft}
        onSubmitPlan={handleSubmitPlan}
        onExportCsv={() =>
          exportTreatmentActionsCsv(
            actions,
            data.members,
            new Set(actions.map((a) => a.id)),
            data.plan.code,
            taskStatuses,
          )
        }
      />

      <EvaluationVersionBar
        systemId={data.system.id}
        evaluationId={data.evaluation.id}
        version={data.evaluation.version}
        versions={data.versions}
      />

      <PlanStatsBar
        plan={data.plan}
        projectedZone={projectedZone}
        definedCount={definedCount}
        actionsTotal={actions.length}
        pendingCount={pendingCount}
        tasksTotal={data.tasks_total}
        tasksDone={data.tasks_done}
        approverName={data.approver_name}
        overdueCount={efficacyKpis.overdueCount}
        dueSoonCount={efficacyKpis.dueSoonCount}
        overduePercent={efficacyKpis.overduePercent}
        slippageRate={efficacyKpis.slippageRate}
        medianDaysToClose={efficacyKpis.medianDaysToClose}
      />

      {data.plan.code !== 'PREVIEW-DRAFT' && (
        <PlanProgressPanel
          actions={actions}
          deadline={data.plan.deadline}
          tasksTotal={data.tasks_total}
          tasksDone={data.tasks_done}
          systemId={data.system.id}
        />
      )}

      <div className="print:hidden">
        <PlanWarningBanners
          globalError={globalError}
          readOnly={readOnly}
          isExecutiveApproval={isExecutiveApproval}
          submitBlocked={submitBlocked}
          pendingCount={pendingCount}
          incompleteActionCount={incompleteActionCount}
          overdueCount={efficacyKpis.overdueCount}
          planStatus={data.plan.status}
          pendingReviewsCount={data.pending_reviews_count}
          overdueReviewsCount={data.overdue_reviews_count}
          annexUncovered={annex?.counts.uncovered ?? 0}
          onOpenAnnex={() => {
            setActiveTab('anexo');
            requestAnimationFrame(() => tabsRef.current?.scrollIntoView({ behavior: 'smooth' }));
          }}
        />
      </div>

      {showSubmitNotice && (
        <div ref={submitNoticeRef} role="status" className="mb-3 rounded-[12px] border border-grb bg-grdim px-5 py-3.5 flex items-center gap-3">
          <CheckCircle2 size={16} className="text-gr shrink-0" />
          <p className="font-sora text-[13.5px] text-ltt">
            <strong>Plan enviado a aprobación.</strong> Hasta que se decida no se puede modificar.
          </p>
        </div>
      )}

      {data.plan.status === 'in_review' && <ApprovalReviewPanel data={data} />}

      <PlanResidualPanel
        planNotes={planNotes}
        approvalLevel={data.plan.approval_level}
        actionsTotal={actions.length}
        acceptedCount={actions.filter((a) => a.option === 'aceptar').length}
        readOnly={readOnly}
        onNotesChange={setPlanNotes}
      />

      {/* Tab switcher */}
      <div ref={tabsRef} className="print:hidden scroll-mt-4 flex items-center gap-1 mb-4 border-b border-ltb">
        {(['acciones', 'anexo', 'historial'] as PlanTab[]).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2.5 font-plex text-[11px] uppercase tracking-[0.7px] font-medium border-b-2 transition-colors -mb-px ${
              activeTab === tab
                ? 'border-brand-blue text-brand-blue'
                : 'border-transparent text-lttm hover:text-ltt'
            }`}
          >
            {tab === 'acciones' ? 'Acciones' : tab === 'anexo' ? 'Anexo A' : 'Historial de auditoría'}
          </button>
        ))}
      </div>

      {activeTab === 'anexo' && (
        <PlanAnnexTab
          comparison={annex}
          conclusion={annexConclusion}
          readOnly={readOnly}
          onConclusionChange={setAnnexConclusion}
        />
      )}

      {activeTab === 'historial' && (
        <PlanHistoryTab
          snapshots={data.plan_snapshots}
          actionEvents={data.plan_action_events}
        />
      )}

      {/* Filter chips */}
      {activeTab === 'acciones' && actions.length > 0 && (efficacyKpis.overdueCount > 0 || efficacyKpis.dueSoonCount > 0 || slippageCount > 0) && (
        <div className="print:hidden flex items-center gap-2 flex-wrap mb-1">
          <span className="font-plex text-[10px] uppercase tracking-[1px] text-lttm">Filtrar:</span>

          {efficacyKpis.overdueCount > 0 && (
            <button
              type="button"
              onClick={() => setActiveFilter((f) => f === 'overdue' ? null : 'overdue')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-[7px] border font-plex text-[10px] uppercase tracking-[0.7px] transition-colors ${
                activeFilter === 'overdue'
                  ? 'border-reb bg-red-dim text-re'
                  : 'border-ltb bg-ltcard2 text-lttm hover:border-reb hover:text-re'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0" />
              Vencidas ({efficacyKpis.overdueCount})
            </button>
          )}

          {efficacyKpis.dueSoonCount > 0 && (
            <button
              type="button"
              onClick={() => setActiveFilter((f) => f === 'due_soon' ? null : 'due_soon')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-[7px] border font-plex text-[10px] uppercase tracking-[0.7px] transition-colors ${
                activeFilter === 'due_soon'
                  ? 'border-orb bg-ordim text-or'
                  : 'border-ltb bg-ltcard2 text-lttm hover:border-orb hover:text-or'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0" />
              Vencen pronto ({efficacyKpis.dueSoonCount})
            </button>
          )}

          {slippageCount > 0 && (
            <button
              type="button"
              onClick={() => setActiveFilter((f) => f === 'slippage' ? null : 'slippage')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-[7px] border font-plex text-[10px] uppercase tracking-[0.7px] transition-colors ${
                activeFilter === 'slippage'
                  ? 'border-orb bg-ordim text-or'
                  : 'border-ltb bg-ltcard2 text-lttm hover:border-orb hover:text-or'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0" />
              Objetivo no alcanzado ({slippageCount})
            </button>
          )}

          {activeFilter && (
            <button
              type="button"
              onClick={() => setActiveFilter(null)}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-[7px] border border-ltb bg-ltbg text-lttm hover:text-ltt font-plex text-[10px] uppercase tracking-[0.7px] transition-colors"
            >
              Todos
            </button>
          )}
        </div>
      )}

      <div className={`space-y-5 ${activeTab !== 'acciones' ? 'hidden' : ''}`}>
        {actions.length === 0 && (
          <div className="rounded-[12px] border border-ltb bg-ltcard p-8 text-center shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
            <div className="w-14 h-14 rounded-full bg-grdim border border-grb flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 className="w-6 h-6 text-gr" />
            </div>
            <h2 className="font-fraunces text-3xl font-semibold text-ltt mb-3">No hay acciones de tratamiento pendientes</h2>
            <p className="font-sora text-[14px] text-ltt2 leading-relaxed">
              Esta evaluación no ha generado modos con severidad suficiente para crear acciones de tratamiento.
              {data.plan.status === 'draft' &&
                ' Envía el plan a aprobación: su aprobación es la de la evaluación, y el plan se cierra al aprobarse.'}
            </p>
          </div>
        )}

        {activeFilter && filteredGroupedActions.length === 0 && (
          <div className="rounded-[12px] border border-ltb bg-ltcard px-6 py-5 text-center">
            <p className="font-sora text-[13px] text-lttm">No hay acciones que coincidan con el filtro activo.</p>
          </div>
        )}

        {filteredGroupedActions.map((group) => (
          <ActionsGroupSection
            key={group.id}
            group={group}
            expandedActionId={expandedActionId}
            taskStatuses={taskStatuses}
            updatingTaskId={updatingTaskId}
            readOnly={readOnly}
            isSavingAction={isSavingAction}
            savingActionId={savingActionId}
            controlResolutionByAction={controlResolutionByAction}
            members={data.members}
            planDeadline={data.plan.deadline}
            aiSystemId={data.system.id}
            evaluationId={data.evaluation.id}
            onToggleAction={(actionId) => setExpandedActionId((c) => (c === actionId ? null : actionId))}
            onPatchAction={patchAction}
            onSelectOption={handleSelectOption}
            onSaveAction={handleSaveAction}
            onTaskStatusChange={handleTaskStatusChange}
            canExecute={['approved', 'in_progress'].includes(data.plan.status)}
            onCloseAction={(action) =>
              setPendingResidual({ taskId: null, action, previousStatus: 'todo' })
            }
            selectedActionIds={selectedActionIds}
            onToggleSelection={toggleActionSelection}
            onToggleGroupSelection={toggleGroupSelection}
            onReview={setReviewingActionId}
          />
        ))}
      </div>

      <BulkActionBar
        selectedCount={selectedActionIds.size}
        onClearSelection={clearSelection}
        onAssign={() => setBulkModal('assign')}
        onSetDueDate={() => setBulkModal('duedate')}
        onChangeOption={() => setBulkModal('option')}
        onExportCsv={() =>
          exportTreatmentActionsCsv(
            actions,
            data.members,
            selectedActionIds,
            data.plan.code,
            taskStatuses
          )
        }
      />

      {bulkModal === 'assign' && (
        <BulkAssignActionsModal
          selectedCount={selectedActionIds.size}
          actionIds={Array.from(selectedActionIds)}
          members={data.members}
          aiSystemId={data.system.id}
          evaluationId={data.evaluation.id}
          onClose={() => setBulkModal(null)}
          onSuccess={() => { setBulkModal(null); clearSelection(); }}
        />
      )}

      {bulkModal === 'duedate' && (
        <BulkSetDueDateModal
          selectedCount={selectedActionIds.size}
          actionIds={Array.from(selectedActionIds)}
          planDeadline={data.plan.deadline}
          aiSystemId={data.system.id}
          evaluationId={data.evaluation.id}
          onClose={() => setBulkModal(null)}
          onSuccess={() => { setBulkModal(null); clearSelection(); }}
        />
      )}

      {bulkModal === 'option' && (
        <BulkChangeOptionModal
          selectedCount={selectedActionIds.size}
          actionIds={Array.from(selectedActionIds)}
          aiSystemId={data.system.id}
          evaluationId={data.evaluation.id}
          onClose={() => setBulkModal(null)}
          onSuccess={() => { setBulkModal(null); clearSelection(); }}
        />
      )}

      {reviewingActionId && (() => {
        const reviewingAction = actions.find((a) => a.id === reviewingActionId)
        if (!reviewingAction) return null
        const previousReviews = (data.action_reviews ?? []).filter((r) => r.action_id === reviewingActionId)
        return (
          <ReviewAcceptanceModal
            action={reviewingAction}
            previousReviews={previousReviews}
            aiSystemId={data.system.id}
            evaluationId={data.evaluation.id}
            onClose={() => setReviewingActionId(null)}
            onSuccess={() => setReviewingActionId(null)}
          />
        )
      })()}

      {pendingResidual && (
        <RecordResidualModal
          action={pendingResidual.action}
          aiSystemId={data.system.id}
          evaluationId={data.evaluation.id}
          onClose={() => {
            const taskId = pendingResidual.taskId;
            if (taskId) {
              setTaskStatuses((prev) => ({
                ...prev,
                [taskId]: pendingResidual.previousStatus,
              }));
            }
            setPendingResidual(null);
          }}
          onSuccess={(sResidualAchieved) => {
            patchAction(pendingResidual.action.id, (a) => ({
              ...a,
              s_residual_achieved: sResidualAchieved,
              status: 'completed',
            }));
            setPendingResidual(null);
          }}
        />
      )}

    </div>
  );
}
