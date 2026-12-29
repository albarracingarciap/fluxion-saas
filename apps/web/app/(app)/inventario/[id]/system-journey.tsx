'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, Archive, ArrowRight, Check, CheckCircle2, Circle, CircleDashed } from 'lucide-react';

import type { StageItem, StepKey, SystemStage, SystemStep } from '@/lib/evaluation-status/stages';

type Navigate = (href: string) => void;

function ItemRow({ item, onNavigate }: { item: StageItem; onNavigate: Navigate }) {
  const Icono = item.done ? CheckCircle2 : item.notYet ? CircleDashed : Circle;
  const estado = item.done ? 'Hecho' : item.notYet ? 'Aún no toca' : item.optional ? 'Sin completar' : 'Pendiente';
  return (
    <li>
      <Link
        href={item.href}
        onClick={() => onNavigate(item.href)}
        className="flex items-start gap-2 rounded-[7px] px-2 py-1.5 font-sora text-[12.5px] text-ltt hover:bg-ltbg hover:text-brand-blue transition-colors"
      >
        <Icono aria-hidden="true" className={`w-4 h-4 shrink-0 mt-px ${item.done ? 'text-gr' : item.notYet || item.optional ? 'text-lttm' : 'text-or'}`} />
        <span className={`flex-1 ${item.done || item.notYet ? 'text-ltt2' : ''}`}>
          {item.done || item.notYet ? item.label : item.action}
          {item.optional && <span className="text-lttm"> · no bloquea</span>}
        </span>
        <span className="font-plex text-[10.5px] text-lttm shrink-0 mt-px">{estado}</span>
      </Link>
    </li>
  );
}

/** Los documentos se pueden adelantar desde que hay clasificación. */
function canAdvance(step: SystemStep, current: StepKey | null): boolean {
  return step.key === 'documentar' && !step.done && (current === 'obligaciones' || current === 'evaluar' || current === 'tratar');
}

/**
 * Recorrido del sistema en siete pasos: dónde está, qué le falta y adónde ir
 * para completarlo. Las reglas están en `lib/evaluation-status/stages.ts`.
 */
export function SystemJourney({ stage, onNavigate }: { stage: SystemStage; onNavigate: Navigate }) {
  const [elegido, setElegido] = useState<StepKey | null>(null);

  if (stage.kind === 'retirado') {
    return (
      <section aria-label="Recorrido del sistema" className="flex items-start gap-2 p-4 mb-5 rounded-[10px] bg-ltcard2 border border-ltb">
        <Archive aria-hidden="true" className="w-4 h-4 text-lttm shrink-0 mt-px" />
        <p className="font-sora text-[12.5px] text-ltt2">
          <strong className="text-ltt">Retirado.</strong> El sistema ya no se usa y no tiene pasos pendientes. Su historial y sus documentos se conservan.
        </p>
      </section>
    );
  }

  if (stage.kind === 'prohibida') {
    return (
      <section aria-label="Recorrido del sistema" className="flex items-start gap-2 p-4 mb-5 rounded-[10px] bg-red-dim border border-reb">
        <AlertTriangle aria-hidden="true" className="w-4 h-4 text-re shrink-0 mt-px" />
        <p className="font-sora text-[12.5px] text-re leading-relaxed">
          <strong>Retirar o rediseñar.</strong> Práctica prohibida (AI Act, Art. 5): no se puede poner en el mercado, en
          servicio ni utilizar en la UE. No se evalúa: hay que retirarlo, o rediseñarlo y volver a clasificarlo. La tarea
          «Cesar el uso» sigue abierta en Tareas hasta que el sistema pase a Retirado.
        </p>
      </section>
    );
  }

  const visible = stage.steps.find((s) => s.key === elegido)
    ?? stage.steps.find((s) => s.current)
    ?? stage.steps[stage.steps.length - 1];
  const cerrado = stage.current === null;
  // En «Vigente» lo vencido ya se ve en el propio paso.
  const avisos = visible.key === 'vigente' ? [] : stage.alerts;

  return (
    <section aria-label="Recorrido del sistema" className="mb-5 rounded-[10px] border border-ltb bg-ltcard shadow-sm overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-ltb bg-ltcard2">
        <div className="min-w-0">
          <h2 className="font-sora text-[14px] font-semibold text-ltt">{stage.label}</h2>
          {stage.next && <p className="font-sora text-[12.5px] text-ltt2 mt-0.5">Lo siguiente: {stage.next.action}</p>}
          {!stage.next && <p className="font-sora text-[12.5px] text-ltt2 mt-0.5">
            {cerrado ? 'No se le exige nada más que la clasificación.' : 'El sistema está al día.'}
          </p>}
        </div>
        {stage.next && (
          <Link
            href={stage.next.href}
            onClick={() => onNavigate(stage.next!.href)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-[9px] font-sora text-[13px] font-medium text-white bg-brand-blue hover:opacity-90 transition-opacity shrink-0"
          >
            Continuar <ArrowRight aria-hidden="true" className="w-3.5 h-3.5" />
          </Link>
        )}
      </div>

      {stage.returned && (
        <p className="px-4 py-2.5 border-b border-ltb bg-ordim font-sora text-[12.5px] text-ltt">{stage.returned}</p>
      )}

      <ol className="flex overflow-x-auto px-2 py-3 gap-1">
        {stage.steps.map((s) => {
          const activo = s.key === visible.key;
          const mal = s.key === 'vigente' && s.current && !stage.vigente;
          return (
            <li key={s.key} className="flex-1 min-w-[80px]">
              <button
                type="button"
                onClick={() => setElegido(s.key)}
                aria-pressed={activo}
                aria-current={s.current ? 'step' : undefined}
                className={`w-full flex flex-col items-center gap-1.5 rounded-[8px] px-1 py-2 transition-colors ${activo ? 'bg-cyan-dim' : 'hover:bg-ltbg'}`}
              >
                <span className={`w-7 h-7 rounded-full border-2 flex items-center justify-center font-sora text-[12px] font-bold ${
                  s.done ? 'bg-grdim border-gr text-gr'
                    : mal ? 'bg-red-dim border-re text-re'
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

      <div className="px-4 pb-4">
        <h3 className="font-sora text-[13px] font-semibold text-ltt">{visible.number}. {visible.label}</h3>
        <p className="font-sora text-[12.5px] text-ltt2 mt-0.5 mb-2">
          {visible.help}
          {canAdvance(visible, stage.current) && ' Puedes adelantar los documentos: no hace falta esperar a cerrar el plan.'}
        </p>
        <ul className="flex flex-col -mx-2">
          {visible.items.map((i) => <ItemRow key={i.key} item={i} onNavigate={onNavigate} />)}
        </ul>
        {avisos.length > 0 && (
          <div className="mt-3 rounded-[8px] border border-orb bg-ordim px-3 py-2">
            <p className="flex items-center gap-1.5 font-sora text-[12.5px] font-semibold text-ltt">
              <AlertTriangle aria-hidden="true" className="w-3.5 h-3.5 text-or" /> Hay algo vencido o pendiente de revisar
            </p>
            <ul className="mt-1 flex flex-col gap-0.5">
              {avisos.map((i) => (
                <li key={i.key}>
                  <Link href={i.href} onClick={() => onNavigate(i.href)} className="font-sora text-[12.5px] text-ltt underline hover:text-brand-blue">
                    {i.action}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
