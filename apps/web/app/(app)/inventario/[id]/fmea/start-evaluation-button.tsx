'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

import { startFmeaEvaluationAction } from './actions';

/** Inicia la primera evaluación de riesgos del sistema y la abre. */
export function StartEvaluationButton({ systemId }: { systemId: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleStart() {
    setError(null);
    startTransition(async () => {
      const result = await startFmeaEvaluationAction({ aiSystemId: systemId });
      if ('error' in result) {
        setError(result.error);
        return;
      }
      router.push(result.path);
      router.refresh();
    });
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleStart}
        disabled={pending}
        className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-br from-[#00adef] to-[#33c3f5] text-white rounded-[8px] font-sora text-[12.5px] font-medium shadow-[0_2px_12px_rgba(0,173,239,0.18)] disabled:opacity-60"
      >
        {pending && <Loader2 size={14} className="animate-spin" />} Iniciar evaluación
      </button>
      {error && <p role="alert" className="mt-3 font-sora text-[12.5px] text-re">{error}</p>}
    </div>
  );
}
