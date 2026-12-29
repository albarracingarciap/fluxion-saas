'use client'

import { useEffect, useRef, useState } from 'react'
import { AlertTriangle, Loader2 } from 'lucide-react'

import { PRODUCTION_REASON_MIN, type ProductionConfirmationRequest } from '@/lib/evaluation-status/deployment'

/**
 * Confirmación del paso a Producción con el plan de despliegue incompleto
 * (C-30). Todavía no se ha guardado nada: cancelar vuelve al formulario.
 */
export function ProductionConfirmDialog({
  request,
  saving,
  error,
  onConfirm,
  onCancel,
}: {
  request: ProductionConfirmationRequest
  saving: boolean
  /** Error al guardar después de confirmar. */
  error: string | null
  onConfirm: (reason: string) => void
  onCancel: () => void
}) {
  const [reason, setReason] = useState('')
  const campo = useRef<HTMLTextAreaElement>(null)
  const valido = reason.trim().length >= PRODUCTION_REASON_MIN
  const aviso = error ?? request.error

  useEffect(() => { campo.current?.focus() }, [])
  useEffect(() => {
    const alPulsar = (e: KeyboardEvent) => { if (e.key === 'Escape' && !saving) onCancel() }
    window.addEventListener('keydown', alPulsar)
    return () => window.removeEventListener('keydown', alPulsar)
  }, [saving, onCancel])

  return (
    <div className="fixed inset-0 z-[10040] flex items-center justify-center p-4 bg-black/40">
      <div role="dialog" aria-modal="true" aria-labelledby="confirmar-produccion" className="bg-ltcard w-full max-w-xl rounded-xl shadow-2xl border border-ltb flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-ltb bg-ltcard2 rounded-t-xl">
          <h2 id="confirmar-produccion" className="flex items-center gap-2 font-sora text-[17px] font-semibold text-ltt">
            <AlertTriangle aria-hidden="true" className="w-4 h-4 text-or" /> ¿Pasar a Producción sin completar el plan de despliegue?
          </h2>
          <p className="font-sora text-[12.5px] text-ltt2 mt-1">Todavía no se ha guardado nada.</p>
        </div>
        <div className="px-6 py-5 overflow-y-auto flex flex-col gap-4">
          <div>
            <p className="font-sora text-[13px] font-semibold text-ltt mb-1.5">Falta:</p>
            <ul className="list-disc pl-5 flex flex-col gap-1 font-sora text-[12.5px] text-ltt2">
              {request.missing.map((m) => <li key={m}>{m}</li>)}
            </ul>
          </div>
          <div>
            <label htmlFor="motivo-produccion" className="block font-sora text-[13px] font-semibold text-ltt mb-1.5">
              Motivo para pasar a Producción ahora
            </label>
            <textarea
              id="motivo-produccion"
              ref={campo}
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full bg-ltbg border border-ltb rounded-lg px-3 py-2 text-[13px] font-sora text-ltt outline-none focus:border-brand-cyan"
            />
            <p className="font-sora text-[11.5px] text-lttm mt-1">
              Al menos {PRODUCTION_REASON_MIN} caracteres. Queda en el historial del sistema con tu nombre y lo que faltaba.
            </p>
          </div>
          {aviso && <p role="alert" className="font-sora text-[12.5px] text-re">{aviso}</p>}
        </div>
        <div className="px-6 py-4 border-t border-ltb flex justify-end gap-2">
          <button type="button" onClick={onCancel} disabled={saving} className="px-4 py-2 rounded-[8px] border border-ltb font-sora text-[13px] text-ltt hover:bg-ltbg disabled:opacity-50">
            Volver sin guardar
          </button>
          <button
            type="button"
            onClick={() => onConfirm(reason.trim())}
            disabled={!valido || saving}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-[8px] bg-brand-blue font-sora text-[13px] font-medium text-white disabled:opacity-50"
          >
            {saving && <Loader2 aria-hidden="true" className="w-3.5 h-3.5 animate-spin" />} Confirmar y guardar
          </button>
        </div>
      </div>
    </div>
  )
}
