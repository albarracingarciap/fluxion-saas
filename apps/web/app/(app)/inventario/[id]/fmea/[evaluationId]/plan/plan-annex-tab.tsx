'use client'

import Link from 'next/link'
import { AlertTriangle } from 'lucide-react'
import { ANNEX_SITUATION_LABEL, type AnnexComparison, type AnnexSituation } from '@/lib/soa/annex-comparison'

const GRUPOS: ReadonlyArray<{ situation: AnnexSituation; help: string; pill: string }> = [
  { situation: 'uncovered', help: 'Aplican según la Declaración, el catálogo tiene controles para ellos y el plan no incluye ninguno. Valora si falta alguno o si se cumplen por otra vía.', pill: 'border-orb bg-ordim text-or' },
  { situation: 'planned', help: 'El plan incluye un control que les corresponde y todavía no está completado con evidencia válida.', pill: 'border-cyan-border bg-cyan-dim text-brand-cyan' },
  { situation: 'implemented', help: 'Su acción está completada, con evidencia válida.', pill: 'border-grb bg-grdim text-gr' },
  { situation: 'declaration', help: 'Ningún control del catálogo les corresponde. Su estado se lleva en la Declaración de Aplicabilidad.', pill: 'border-ltb bg-ltbg text-lttm' },
]

type Props = {
  /** null si no se pudieron leer los datos. */
  comparison: AnnexComparison | null
  conclusion: string
  readOnly: boolean
  onConclusionChange: (value: string) => void
}

/** Comparación del plan con el anexo A de la ISO/IEC 42001 (C-16, §6.1.3). */
export function PlanAnnexTab({ comparison, conclusion, readOnly, onConclusionChange }: Props) {
  if (!comparison) {
    return (
      <p className="rounded-[12px] border border-reb bg-red-dim px-5 py-4 font-sora text-[13px] text-re">
        No se pudo cargar la comparación con el anexo A. Recarga la página para volver a intentarlo.
      </p>
    )
  }

  const { rows, counts, notApplicable } = comparison
  const vinculados = rows.filter((r) => r.linked).length
  const mixto = vinculados > 0 && vinculados < rows.length

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-sora text-[17px] font-semibold text-ltt">Comparación con el anexo A</h2>
        <p className="mt-1 max-w-[820px] font-sora text-[13px] text-ltt2 leading-relaxed">
          Contrasta los controles de este plan con los que la{' '}
          <Link href="/plantillas/soa-iso42001" className="text-brand-blue underline">Declaración de Aplicabilidad</Link>{' '}
          marca como aplicables, para no omitir ninguno necesario (ISO/IEC 42001, §6.1.3). Que falte alguno no impide enviar
          el plan: muchos son de la organización y no de un sistema.
        </p>
      </div>

      {rows.length === 0 ? (
        <p className="rounded-[12px] border border-ltb bg-ltcard px-5 py-4 font-sora text-[13px] text-ltt2">
          La Declaración de Aplicabilidad no tiene todavía controles aplicables: no hay con qué comparar el plan.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
            {GRUPOS.map(({ situation }) => (
              <div key={situation} className="rounded-[12px] border border-ltb bg-ltcard px-4 py-3">
                <div className="font-plex text-[10px] uppercase tracking-[1px] text-lttm">{ANNEX_SITUATION_LABEL[situation]}</div>
                <div className="mt-1 font-sora font-bold text-[24px] text-ltt">{counts[situation]}</div>
              </div>
            ))}
          </div>
          {vinculados === 0 && (
            <p className="font-sora text-[12.5px] text-ltt2">
              La Declaración no vincula ningún control a este sistema: compruébalo si el sistema entra en su alcance.
            </p>
          )}
        </>
      )}

      {notApplicable.length > 0 && (
        <div className="flex items-start gap-2 rounded-[10px] border border-orb bg-ordim px-4 py-3 font-sora text-[13px] text-or">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            El plan cubre controles que la Declaración no marca como aplicables:{' '}
            {notApplicable.map((n) => `${n.code} ${n.title}`).join('; ')}. Revisa si deben aplicar.
          </span>
        </div>
      )}

      <div className="rounded-[12px] border border-ltb bg-ltcard p-5">
        <label htmlFor="conclusion-anexo-a" className="font-sora text-[14px] font-semibold text-ltt">Conclusión de la comparación</label>
        <p className="mt-0.5 font-sora text-[12.5px] text-ltt2">Opcional. Explica por qué los controles del plan son suficientes o qué falta.</p>
        <textarea
          id="conclusion-anexo-a"
          value={conclusion}
          onChange={(e) => onConclusionChange(e.target.value)}
          disabled={readOnly}
          rows={3}
          maxLength={4000}
          placeholder={readOnly ? 'Sin conclusión.' : 'Por ejemplo: A.8.3 se cumple con el canal de avisos de la organización; no hace falta un control propio del sistema.'}
          className="mt-3 w-full rounded-[10px] border border-ltb bg-ltbg px-4 py-3 text-[13px] font-sora text-ltt outline-none focus:border-cyan-border disabled:opacity-70"
        />
      </div>

      {GRUPOS.map(({ situation, help, pill }) => {
        // Primero los que la Declaración vincula a este sistema.
        const items = rows.filter((r) => r.situation === situation).sort((a, b) => Number(b.linked) - Number(a.linked))
        if (items.length === 0) return null
        return (
          <section key={situation} aria-labelledby={`anexo-${situation}`} className="rounded-[12px] border border-ltb bg-ltcard overflow-hidden">
            <div className="px-5 py-3.5 border-b border-ltb bg-ltcard2">
              <h3 id={`anexo-${situation}`} className="font-sora text-[14px] font-semibold text-ltt flex items-center gap-2">
                <span className={`inline-flex rounded-[6px] border px-2 py-0.5 font-sora text-[12px] ${pill}`}>{ANNEX_SITUATION_LABEL[situation]}</span>
                <span className="text-lttm font-normal">{items.length}</span>
              </h3>
              <p className="mt-1.5 font-sora text-[12.5px] text-ltt2">{help}</p>
            </div>
            <ul className="divide-y divide-ltb">
              {items.map((r) => (
                <li key={r.code} className="px-5 py-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="font-plex text-[12px] text-lttm w-[62px] shrink-0">{r.code}</span>
                  <span className="font-sora text-[13px] text-ltt">{r.title}</span>
                  {mixto && r.linked && <span className="font-sora text-[11.5px] text-brand-blue">Vinculado a este sistema</span>}
                  {r.controls.length > 0 && (
                    <span className="font-sora text-[12px] text-ltt2 sm:ml-auto">En el plan: {r.controls.join(', ')}</span>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
