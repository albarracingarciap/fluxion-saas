import { Check } from 'lucide-react';

export type RailStep = { key: string; number: number; label: string; done: boolean; current: boolean };

/** Los pasos de un recorrido, numerados; al pulsar uno se ve su contenido. */
export function StepRail<S extends RailStep>({ steps, selected, overdue, onSelect }: {
  steps: readonly S[]
  selected: S['key']
  /** El paso actual tiene algo vencido. */
  overdue?: S['key'] | null
  onSelect: (key: S['key']) => void
}) {
  return (
    <ol className="flex overflow-x-auto px-2 py-3 gap-1">
      {steps.map((s) => {
        const activo = s.key === selected;
        return (
          <li key={s.key} className="flex-1 min-w-[80px]">
            <button
              type="button"
              onClick={() => onSelect(s.key)}
              aria-pressed={activo}
              aria-current={s.current ? 'step' : undefined}
              className={`w-full flex flex-col items-center gap-1.5 rounded-[8px] px-1 py-2 transition-colors ${activo ? 'bg-cyan-dim' : 'hover:bg-ltbg'}`}
            >
              <span className={`w-7 h-7 rounded-full border-2 flex items-center justify-center font-sora text-[12px] font-bold ${
                s.done ? 'bg-grdim border-gr text-gr'
                  : overdue === s.key ? 'bg-red-dim border-re text-re'
                    : s.current ? 'bg-brand-blue border-brand-blue text-white'
                      : 'bg-ltcard border-ltb text-lttm'
              }`}>
                {s.done ? <Check aria-hidden="true" className="w-3.5 h-3.5" strokeWidth={3} /> : s.number}
              </span>
              <span className={`font-sora text-[11.5px] text-center leading-tight ${s.current ? 'font-semibold text-ltt' : 'text-ltt2'}`}>
                {s.label}
                <span className="sr-only">{s.done ? ', hecho' : s.current ? ', paso actual' : ', pendiente'}</span>
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
