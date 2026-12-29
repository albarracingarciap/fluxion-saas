'use client'

import { AlertTriangle } from 'lucide-react'

import { addedPractices } from '@/lib/ai-act'
import { C1_CONFIRMADAS, practicasSinConfirmar, type Answers, type Option } from '@/lib/preliminary-questionnaire/schema'

/**
 * Prácticas prohibidas incorporadas después de responder (C-32): se pregunta
 * solo por ellas y se conserva lo ya respondido.
 */
export function PracticasNuevas({
  answers, options, set,
}: {
  answers: Answers
  options: Option[]
  set: (key: string, value: string | string[]) => void
}) {
  const nuevas = practicasSinConfirmar(answers)
  if (nuevas.length === 0) return null

  return (
    <div className="rounded-[10px] border border-orb bg-ordim p-3.5 flex flex-col gap-2">
      <p className="flex items-start gap-2 font-sora text-[12.5px] font-medium text-ltt">
        <AlertTriangle size={14} className="text-or shrink-0 mt-0.5" />
        La lista ha cambiado desde que respondiste. Comprueba si se da alguna de estas prácticas:
      </p>
      <ul className="font-sora text-[12px] text-ltt2 list-disc pl-9 flex flex-col gap-1">
        {nuevas.map((p) => <li key={p}>{options.find((o) => o.value === p)?.label ?? p}</li>)}
      </ul>
      <p className="font-sora text-[11.5px] text-ltt2 pl-[22px]">
        Si se da alguna, márcala en la lista. Lo que ya habías respondido se conserva.
      </p>
      <button type="button" onClick={() => set(C1_CONFIRMADAS, addedPractices())}
        className="self-start ml-[22px] px-3 py-1.5 rounded-[7px] border border-ltb2 bg-ltcard font-sora text-[12px] text-ltt hover:border-brand-cyan">
        {nuevas.length === 1 ? 'Esta práctica no se da' : 'Ninguna de estas se da'}
      </button>
    </div>
  )
}
