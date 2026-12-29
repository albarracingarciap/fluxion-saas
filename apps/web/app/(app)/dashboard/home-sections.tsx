import Link from 'next/link'
import { AlertTriangle, ArrowRight, CalendarClock, ListTodo, Plus } from 'lucide-react'

import { StepProgress } from '@/components/inventory/StepProgress'
import { DEADLINE_WINDOW_DAYS, formatDeadline } from '@/lib/dashboard/deadlines'
import type { HomeData } from '@/lib/dashboard/home'
import { ISO_HREF } from '@/lib/iso/journey'
import { homeHeadline, type HomeIso, type HomeRow, type HomeView } from '@/lib/evaluation-status/home'

const RIESGO: Record<string, { label: string; tone: string }> = {
  prohibited: { label: 'Práctica prohibida', tone: 'text-re' },
  high: { label: 'Alto riesgo', tone: 'text-re' },
  limited: { label: 'Riesgo limitado', tone: 'text-or' },
  minimal: { label: 'Riesgo mínimo', tone: 'text-gr' },
}

/** Filas visibles: las de quien mira van siempre primero. */
const MAX_FILAS = 10
const MAX_VENCIMIENTOS = 6

export function HomeHeader({ organizationName, view, tasks }: { organizationName: string; view: HomeView; tasks: HomeData['tasks'] }) {
  const { title, subtitle } = homeHeadline(view)
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="font-plex text-[11px] uppercase tracking-[1px] text-lttm mb-2">{organizationName}</p>
        <h1 className="font-sora font-bold text-[30px] leading-tight text-ltt">{title}</h1>
        <p className="font-sora text-[14px] text-ltt2 mt-1.5">{subtitle}</p>
        {tasks.open > 0 && (
          <Link href="/tareas" className="inline-flex items-center gap-1.5 mt-2 font-sora text-[13px] text-brand-blue hover:underline">
            <ListTodo aria-hidden="true" size={14} />
            {tasks.open === 1 ? 'Tienes 1 tarea asignada' : `Tienes ${tasks.open} tareas asignadas`}
            {tasks.overdue > 0 && <strong className="text-re">· {tasks.overdue === 1 ? '1 vencida' : `${tasks.overdue} vencidas`}</strong>}
          </Link>
        )}
      </div>
      <Link
        href="/inventario/nuevo"
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[9px] border border-ltb bg-ltcard text-ltt font-sora text-[13px] font-medium hover:border-cyan-border transition-colors"
      >
        <Plus aria-hidden="true" size={15} /> Nuevo sistema
      </Link>
    </header>
  )
}

export function NextUpCard({ nextUp }: { nextUp: NonNullable<HomeView['nextUp']> }) {
  return (
    <section aria-label="Lo siguiente para ti" className="rounded-[14px] bg-brand-blue text-white p-7 flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
      <div className="flex-1 min-w-[280px]">
        <p className="font-sora text-[13px] opacity-85">Lo siguiente para ti · {nextUp.system}</p>
        <h2 className="font-sora text-[21px] font-semibold leading-snug mt-1.5">{nextUp.action}</h2>
        <p className="font-sora text-[13.5px] opacity-85 mt-1.5">{nextUp.reason}</p>
      </div>
      <Link
        href={nextUp.href}
        className="inline-flex items-center gap-2 px-5 py-3 rounded-[10px] bg-white text-[#004aad] font-sora text-[14px] font-semibold hover:opacity-90 transition-opacity shrink-0"
      >
        {nextUp.cta} <ArrowRight aria-hidden="true" size={15} />
      </Link>
    </section>
  )
}

function SystemRow({ row }: { row: HomeRow }) {
  const riesgo = RIESGO[row.level ?? ''] ?? { label: 'Sin clasificar', tone: 'text-lttm' }
  const sinNivel = row.progress.current === null && row.level !== 'prohibited'
  const { task } = row
  return (
    <tr className="border-t border-ltb align-top">
      <th scope="row" className="px-5 py-4 text-left font-normal">
        <Link href={`/inventario/${row.id}`} className="font-sora text-[13.5px] font-semibold text-ltt hover:text-brand-blue">{row.name}</Link>
        {!sinNivel && <div className={`font-sora text-[12px] mt-0.5 ${riesgo.tone}`}>{riesgo.label}</div>}
      </th>
      <td className="px-3 py-4"><StepProgress progress={row.progress} /></td>
      <td className="px-3 py-4 font-sora text-[12.5px]">
        <span className={task ? 'text-ltt' : 'text-ltt2'}>{task?.action ?? row.progress.idle}</span>
        {row.alert && (
          <span className="flex items-start gap-1 mt-1 font-semibold text-re">
            <AlertTriangle aria-hidden="true" size={13} className="shrink-0 mt-px" /> {row.alert}
          </span>
        )}
      </td>
      <td className={`px-3 py-4 font-sora text-[12.5px] ${task?.mine ? 'font-semibold text-ltt' : task?.unassigned ? 'text-re' : 'text-ltt2'}`}>
        {task?.who ?? '—'}
      </td>
      <td className="px-5 py-4 text-right">
        <Link
          href={task?.mine ? task.href : `/inventario/${row.id}`}
          aria-label={`${task?.mine ? 'Continuar' : 'Abrir'}: ${row.name}`}
          className={`inline-flex px-3.5 py-2 rounded-[8px] border border-brand-blue font-sora text-[12.5px] font-semibold transition-opacity hover:opacity-85 ${
            task?.mine ? 'bg-brand-blue text-white' : 'bg-ltcard text-brand-blue'
          }`}
        >
          {task?.mine ? 'Continuar' : 'Abrir'}
        </Link>
      </td>
    </tr>
  )
}

export function SystemsStatusSection({ view }: { view: HomeView }) {
  const visibles = view.rows.slice(0, MAX_FILAS)
  return (
    <section aria-labelledby="inicio-sistemas" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="inicio-sistemas" className="font-sora text-[17px] font-semibold text-ltt">Dónde está cada sistema</h2>
        {view.exigibles > 0 && (
          <p className="font-sora text-[13px] text-ltt2">{view.vigentes} de {view.exigibles} {view.vigentes === 1 ? 'vigente' : 'vigentes'}</p>
        )}
      </div>
      <div className="bg-ltcard border border-ltb rounded-[14px] overflow-x-auto shadow-[0_2px_12px_rgba(0,74,173,0.03)]">
        {visibles.length === 0 ? (
          <p className="px-5 py-6 font-sora text-[13px] text-ltt2">Todos los sistemas registrados están retirados.</p>
        ) : (
          <table className="w-full min-w-[820px] border-collapse">
            <thead>
              <tr className="bg-ltcard2 text-left font-plex text-[10.5px] uppercase tracking-[0.7px] text-ltt2">
                <th scope="col" className="px-5 py-3 w-[25%] font-medium">Sistema</th>
                <th scope="col" className="px-3 py-3 w-[22%] font-medium">Paso actual</th>
                <th scope="col" className="px-3 py-3 w-[27%] font-medium">Qué falta</th>
                <th scope="col" className="px-3 py-3 w-[15%] font-medium">Quién actúa</th>
                <th scope="col" className="px-5 py-3 w-[11%] font-medium text-right">Acción</th>
              </tr>
            </thead>
            <tbody>{visibles.map((r) => <SystemRow key={r.id} row={r} />)}</tbody>
          </table>
        )}
      </div>
      {view.rows.length > visibles.length && (
        <Link href="/inventario" className="self-start font-sora text-[13px] text-brand-blue hover:underline">
          Ver los {view.rows.length} sistemas
        </Link>
      )}
    </section>
  )
}

/** El sistema de gestión es de la organización: va aparte de los sistemas. */
export function IsoSection({ iso }: { iso: HomeIso }) {
  const { task } = iso
  return (
    <section aria-labelledby="inicio-iso" className="flex flex-col gap-3">
      <h2 id="inicio-iso" className="font-sora text-[17px] font-semibold text-ltt">ISO 42001, en la organización</h2>
      <div className="bg-ltcard border border-ltb rounded-[14px] p-5 shadow-[0_2px_12px_rgba(0,74,173,0.03)] flex flex-wrap items-center gap-x-8 gap-y-4">
        <div className="w-[230px]"><StepProgress progress={iso.progress} /></div>
        <div className="flex-1 min-w-[240px] font-sora text-[12.5px]">
          <p className={task ? 'text-ltt' : 'text-ltt2'}>{task?.action ?? 'No queda ningún paso pendiente.'}</p>
          {iso.alert && (
            <p className="flex items-start gap-1 mt-1 font-semibold text-re">
              <AlertTriangle aria-hidden="true" size={13} className="shrink-0 mt-px" /> {iso.alert}
            </p>
          )}
          {task && <p className={`mt-1 ${task.mine ? 'font-semibold text-ltt' : task.unassigned ? 'text-re' : 'text-ltt2'}`}>Quién actúa: {task.who}</p>}
        </div>
        <Link
          href={task?.mine ? task.href : ISO_HREF}
          aria-label={`${task?.mine ? 'Continuar' : 'Abrir'}: ISO 42001`}
          className={`inline-flex px-3.5 py-2 rounded-[8px] border border-brand-blue font-sora text-[12.5px] font-semibold transition-opacity hover:opacity-85 ${
            task?.mine ? 'bg-brand-blue text-white' : 'bg-ltcard text-brand-blue'
          }`}
        >
          {task?.mine ? 'Continuar' : 'Abrir'}
        </Link>
      </div>
    </section>
  )
}

export function DeadlinesSection({ deadlines, incomplete }: { deadlines: HomeData['deadlines']; incomplete: boolean }) {
  const now = new Date()
  const visibles = deadlines.slice(0, MAX_VENCIMIENTOS)
  const resto = deadlines.length - visibles.length
  return (
    <section aria-labelledby="inicio-vence" className="bg-ltcard border border-ltb rounded-[14px] p-5 shadow-[0_2px_12px_rgba(0,74,173,0.03)]">
      <h2 id="inicio-vence" className="flex items-center gap-2 font-sora text-[17px] font-semibold text-ltt">
        <CalendarClock aria-hidden="true" size={16} className="text-lttm" /> Lo que vence
      </h2>
      <p className="font-sora text-[12.5px] text-ltt2 mt-1">Lo vencido y lo que vence en los próximos {DEADLINE_WINDOW_DAYS} días.</p>
      {incomplete && (
        <p role="status" className="font-sora text-[12.5px] text-re mt-2">No se han podido cargar todos los vencimientos: puede faltar alguno.</p>
      )}
      {visibles.length === 0 ? (
        !incomplete && <p className="font-sora text-[13px] text-ltt mt-3">No hay nada vencido ni próximo a vencer.</p>
      ) : (
        <ul className="mt-3 divide-y divide-ltb">
          {visibles.map((d) => (
            <li key={d.key}>
              <Link href={d.href} className="flex items-baseline justify-between gap-4 py-2.5 font-sora text-[13px] text-ltt hover:text-brand-blue">
                <span>{d.label} <span className="text-ltt2">· {d.subject}</span></span>
                <span className={`shrink-0 font-semibold ${d.overdue ? 'text-re' : ''}`}>
                  {d.overdue && 'Venció el '}{formatDeadline(d.date, now)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {resto > 0 && <p className="font-sora text-[12.5px] text-ltt2 mt-2">Y {resto} más.</p>}
    </section>
  )
}
