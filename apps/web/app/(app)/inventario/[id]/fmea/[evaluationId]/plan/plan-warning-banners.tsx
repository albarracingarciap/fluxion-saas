'use client'

import { AlertTriangle, Clock, Info, RefreshCw } from 'lucide-react'

type Props = {
  globalError: string | null
  readOnly: boolean
  isExecutiveApproval: boolean
  submitBlocked: boolean
  pendingCount: number
  incompleteActionCount: number
  overdueCount: number
  planStatus: string
  pendingReviewsCount?: number
  overdueReviewsCount?: number
  /** Controles aplicables del anexo A que el plan no cubre (C-16). */
  annexUncovered?: number
  onOpenAnnex?: () => void
}

export function PlanWarningBanners({
  globalError,
  readOnly,
  isExecutiveApproval,
  submitBlocked,
  pendingCount,
  incompleteActionCount,
  overdueCount,
  planStatus,
  pendingReviewsCount = 0,
  overdueReviewsCount = 0,
  annexUncovered = 0,
  onOpenAnnex,
}: Props) {
  const showOverdueBanner =
    overdueCount > 0 && ['approved', 'in_progress'].includes(planStatus)

  const showReviewBanner = pendingReviewsCount > 0

  return (
    <>
      {globalError && (
        <div className="mb-5 flex items-start gap-2 rounded-[10px] border border-reb bg-red-dim px-4 py-3 text-re font-sora text-[13px]">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{globalError}</span>
        </div>
      )}

      {showReviewBanner && (
        <div className={`mb-5 flex items-start gap-2 rounded-[10px] border px-4 py-3 font-sora text-[13px] ${
          overdueReviewsCount > 0
            ? 'border-reb bg-red-dim text-re'
            : 'border-orb bg-ordim text-or'
        }`}>
          <RefreshCw className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            {overdueReviewsCount > 0 ? (
              <>
                <strong>{overdueReviewsCount} {overdueReviewsCount === 1 ? 'revisión vencida' : 'revisiones vencidas'}</strong>
                {pendingReviewsCount > overdueReviewsCount && ` y ${pendingReviewsCount - overdueReviewsCount} próximas`}
                {' '}— las acciones aceptadas o diferidas deben re-evaluarse periódicamente para mantener la trazabilidad regulatoria.
              </>
            ) : (
              <>
                <strong>{pendingReviewsCount} {pendingReviewsCount === 1 ? 'revisión periódica próxima' : 'revisiones periódicas próximas'}</strong>
                {' '}— las acciones aceptadas o diferidas requieren re-evaluación antes de que venza su fecha de revisión.
              </>
            )}
          </span>
        </div>
      )}

      {showOverdueBanner && (
        <div className="mb-5 flex items-start gap-2 rounded-[10px] border border-reb bg-red-dim px-4 py-3 text-re font-sora text-[13px]">
          <Clock className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            <strong>{overdueCount} {overdueCount === 1 ? 'acción vencida requiere' : 'acciones vencidas requieren'}</strong> atención inmediata — la fecha objetivo ya ha pasado sin que se hayan completado.
          </span>
        </div>
      )}

      {!readOnly && isExecutiveApproval && (
        <div className="mb-5 flex items-start gap-2 rounded-[10px] border border-reb bg-red-dim px-4 py-3 text-re font-sora text-[13px]">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            Zona I requiere aprobación de la Revisión por la Dirección. Define todas las acciones del plan y envíalo: la decisión se toma en Aprobaciones y el acta se genera al cerrarse.
          </span>
        </div>
      )}

      {!readOnly && submitBlocked && (
        <div className="mb-5 flex items-start gap-2 rounded-[10px] border border-orb bg-ordim px-4 py-3 text-or font-sora text-[13px]">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            {pendingCount > 0
              ? `Quedan ${pendingCount} acciones sin definir antes de poder enviar el plan a aprobación.`
              : `Hay ${incompleteActionCount} acciones con datos incompletos o inconsistentes que debes revisar antes del envío.`}
          </span>
        </div>
      )}

      {!readOnly && !submitBlocked && annexUncovered > 0 && (
        <div className="mb-5 flex items-start gap-2 rounded-[10px] border border-cyan-border bg-cyan-dim px-4 py-3 text-ltt font-sora text-[13px]">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-brand-cyan" />
          <span>
            Antes de enviarlo, ten en cuenta que el plan no cubre {annexUncovered === 1 ? '1 control aplicable' : `${annexUncovered} controles aplicables`} del
            anexo A. No impide el envío.{' '}
            <button type="button" onClick={onOpenAnnex} className="text-brand-blue underline">Ver la comparación</button>
          </span>
        </div>
      )}
    </>
  )
}
