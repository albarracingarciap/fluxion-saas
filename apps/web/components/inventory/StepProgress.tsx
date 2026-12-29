import type { StageProgress } from '@/lib/evaluation-status/stages'

const TRAMO: Record<StageProgress['segments'][number], string> = {
  hecho: 'bg-gr border-gr',
  actual: 'bg-brand-blue border-brand-blue',
  vencido: 'bg-re border-re',
  pendiente: 'bg-ltcard border-ltb',
}

/** Paso actual de un recorrido, en una línea: un tramo por paso y su nombre. */
export function StepProgress({ progress }: { progress: Pick<StageProgress, 'label' | 'segments'> }) {
  return (
    <div className="flex flex-col gap-1.5">
      {progress.segments.length > 0 && (
        <div aria-hidden="true" className="flex gap-[3px] max-w-[170px]">
          {progress.segments.map((s, i) => (
            <span key={i} className={`flex-1 h-2 rounded-[2px] border ${TRAMO[s]}`} />
          ))}
        </div>
      )}
      <span className="font-sora text-[12.5px] text-ltt">{progress.label}</span>
    </div>
  )
}
