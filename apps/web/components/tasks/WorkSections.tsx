'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import type { WorkStep } from '@/lib/tasks/work'

/** Grupo de la vista Lista, con su cuenta. */
export function WorkSection({ title, count, help, children }: { title: string; count: number; help?: string; children: React.ReactNode }) {
  return (
    <section aria-label={title} className="flex flex-col gap-2.5">
      <div>
        <h2 className="font-sora text-[16px] font-semibold text-ltt">{title} <span className="text-ltt2 font-normal">({count})</span></h2>
        {help && <p className="font-sora text-[12.5px] text-ltt2 mt-0.5">{help}</p>}
      </div>
      {children}
    </section>
  )
}

export function WorkEmpty({ children }: { children: React.ReactNode }) {
  return <p className="px-5 py-4 rounded-[12px] border border-ltb bg-ltcard font-sora text-[13px] text-ltt2">{children}</p>
}

export function WorkList({ children }: { children: React.ReactNode }) {
  return <ul className="rounded-[12px] border border-ltb bg-ltcard divide-y divide-ltb">{children}</ul>
}

const boton = 'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[8px] border border-ltb bg-ltcard2 font-sora text-[12.5px] font-medium text-ltt hover:border-cyan-border transition-colors shrink-0'

/** Fila: qué hay que hacer, de qué sistema y paso sale y el botón que lleva allí. */
export function WorkRow({ title, detail, aside, cta, href, onOpen }: {
  title: string
  detail: string
  aside?: React.ReactNode
  cta: string
  href?: string
  onOpen?: () => void
}) {
  const contenido = <>{cta} <ArrowRight aria-hidden="true" size={13} /><span className="sr-only">: {title}</span></>
  return (
    <li className="flex flex-wrap items-center gap-x-5 gap-y-2 px-5 py-3.5">
      <div className="flex-1 min-w-[240px]">
        <p className="font-sora text-[13.5px] font-medium text-ltt">{title}</p>
        <p className="font-sora text-[12.5px] text-ltt2 mt-0.5">{detail}</p>
      </div>
      {aside && <div className="font-sora text-[12.5px] text-ltt2">{aside}</div>}
      {href
        ? <Link href={href} className={boton}>{contenido}</Link>
        : <button type="button" onClick={onOpen} className={boton}>{contenido}</button>}
    </li>
  )
}

export function StepRow({ step, others }: { step: WorkStep; others?: boolean }) {
  return (
    <WorkRow
      title={step.action}
      detail={`${step.systemName} · ${step.step}`}
      aside={others ? <span className={step.unassigned ? 'text-re font-medium' : ''}>{step.who}</span> : undefined}
      cta={others ? 'Ver' : 'Continuar'}
      href={step.href}
    />
  )
}
