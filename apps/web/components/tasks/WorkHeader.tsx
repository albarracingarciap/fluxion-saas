'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { BarChart2, CalendarDays, ChevronDown, Columns, LayoutTemplate, ListTodo, Plus, RefreshCw } from 'lucide-react'

import { SCOPE_PARAM, scopeOf, withScope, type WorkScope } from '@/lib/tasks/work'

const VISTAS = [
  { label: 'Lista', href: '/tareas', icon: ListTodo },
  { label: 'Tablero', href: '/kanban', icon: Columns },
  { label: 'Calendario', href: '/tareas/calendario', icon: CalendarDays },
] as const

const MAS = [
  { label: 'Métricas', help: 'Cómo va el trabajo del equipo', href: '/tareas/metricas', icon: BarChart2 },
  { label: 'Tareas recurrentes', help: 'Las que se crean solas cada cierto tiempo', href: '/tareas/recurrentes', icon: RefreshCw },
  { label: 'Plantillas', help: 'Tareas tipo para no empezar de cero', href: '/tareas/plantillas', icon: LayoutTemplate },
] as const

/** De quién son las tareas que se ven. Está en la dirección: se mantiene al cambiar de vista. */
export function useWorkScope(): [WorkScope, (scope: WorkScope) => void] {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const setScope = useCallback((scope: WorkScope) => {
    const q = new URLSearchParams(params.toString())
    if (scope === 'equipo') q.set(SCOPE_PARAM, 'equipo')
    else q.delete(SCOPE_PARAM)
    const consulta = q.toString()
    router.replace(consulta ? `${pathname}?${consulta}` : pathname, { scroll: false })
  }, [params, pathname, router])
  return [scopeOf(params.get(SCOPE_PARAM)), setScope]
}

const grupo = 'inline-flex items-center gap-1 p-1 rounded-[10px] border border-ltb bg-ltcard2'
const opcion = (activa: boolean) =>
  `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[7px] font-sora text-[12.5px] transition-colors ${
    activa ? 'bg-ltcard text-ltt font-semibold shadow-sm' : 'text-ltt2 hover:text-ltt'
  }`

function MasMenu() {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const fuera = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', fuera)
    document.addEventListener('keydown', tecla)
    return () => { document.removeEventListener('mousedown', fuera); document.removeEventListener('keydown', tecla) }
  }, [open])

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="menu-mas-tareas"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-[9px] border border-ltb bg-ltcard font-sora text-[13px] text-ltt hover:border-cyan-border transition-colors"
      >
        Más <ChevronDown aria-hidden="true" size={14} className={open ? 'rotate-180' : ''} />
      </button>
      {open && (
        <ul id="menu-mas-tareas" className="absolute right-0 top-[calc(100%+6px)] z-50 w-[290px] p-1.5 rounded-[11px] border border-ltb bg-ltcard shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
          {MAS.map(({ label, help, href, icon: Icon }) => (
            <li key={href}>
              <Link href={href} className="flex items-start gap-2.5 px-3 py-2.5 rounded-[8px] hover:bg-ltbg">
                <Icon aria-hidden="true" size={15} className="mt-0.5 text-lttm shrink-0" />
                <span>
                  <span className="block font-sora text-[13px] text-ltt">{label}</span>
                  <span className="block font-sora text-[12px] text-ltt2">{help}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** Cabecera común de las tres vistas de Mi trabajo. */
export function WorkHeader({ scope, onScope, onCreate }: { scope: WorkScope; onScope: (s: WorkScope) => void; onCreate: () => void }) {
  const pathname = usePathname()
  return (
    <header className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-sora font-bold text-[30px] leading-tight text-ltt">Mi trabajo</h1>
          <p className="font-sora text-[14px] text-ltt2 mt-1.5">
            Tareas y aprobaciones en un solo sitio, y lo que has pedido a otras personas.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <MasMenu />
          <button
            type="button"
            onClick={onCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-brand-cyan to-brand-blue text-white rounded-[9px] font-sora text-[13px] font-medium"
          >
            <Plus aria-hidden="true" size={15} /> Nueva tarea
          </button>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <nav aria-label="Vista" className={grupo}>
          {VISTAS.map(({ label, href, icon: Icon }) => (
            <Link key={href} href={withScope(href, scope)} aria-current={pathname === href ? 'page' : undefined} className={opcion(pathname === href)}>
              <Icon aria-hidden="true" size={14} /> {label}
            </Link>
          ))}
        </nav>
        <div role="group" aria-label="De quién" className={grupo}>
          {([['mias', 'Mías'], ['equipo', 'Del equipo']] as const).map(([valor, label]) => (
            <button key={valor} type="button" aria-pressed={scope === valor} onClick={() => onScope(valor)} className={opcion(scope === valor)}>
              {label}
            </button>
          ))}
        </div>
      </div>
    </header>
  )
}
