'use client'

import React, { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { useSidebarStore } from "@/lib/store/sidebarStore"
import { AREAS, resolveLocation, type Area, type AreaKey } from "@/lib/navigation/areas"
import {
  Activity, Boxes, CheckSquare, ClipboardList, FileCheck, Home,
  PanelLeftClose, PanelLeftOpen, Settings, ShieldAlert,
} from "lucide-react"

const ICONS: Record<AreaKey, React.ReactNode> = {
  inicio:         <Home size={16} />,
  sistemas:       <Boxes size={16} />,
  riesgos:        <ShieldAlert size={16} />,
  iso:            <ClipboardList size={16} />,
  evidencias:     <FileCheck size={16} />,
  trabajo:        <CheckSquare size={16} />,
  operacion:      <Activity size={16} />,
  administracion: <Settings size={16} />,
}

export type SidebarOrgState = {
  name: string
  role: string
  plan: string
  initials: string
  logo_url?: string | null
  // Descubrimientos solo aparece si hay algún módulo contratado que los
  // produzca. Se calcula en el layout (servidor) y llega ya resuelto: el
  // sidebar no consulta entitlements.
  showDiscoveries?: boolean
  pendingDiscoveries?: number
  /** Incidentes con plazo de notificación vivo (Art. 73). */
  openIncidentDeadlines?: number
}

const DEFAULT_SIDEBAR_ORG_STATE: SidebarOrgState = {
  name: 'Organización',
  role: 'Miembro',
  plan: 'Starter',
  initials: 'OR',
  logo_url: null,
  showDiscoveries: false,
  pendingDiscoveries: 0,
  openIncidentDeadlines: 0,
}

// ── Tooltip wrapper ──────────────────────────────────────────
function Tip({ label, children }: { label: string; children: React.ReactNode }) {
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null)
  const ref = React.useRef<HTMLDivElement>(null)

  return (
    <div
      ref={ref}
      className="flex"
      onMouseEnter={() => {
        const el = ref.current?.firstElementChild as HTMLElement | null
        if (el) {
          const rect = el.getBoundingClientRect()
          setPos({ top: rect.top + rect.height / 2, left: rect.right + 10 })
        }
      }}
      onMouseLeave={() => setPos(null)}
    >
      {children}
      {pos && (
        <div
          className="fixed z-[9999] pointer-events-none"
          style={{ top: pos.top, left: pos.left, transform: "translateY(-50%)" }}
        >
          <div className="bg-dk6 border border-dkb text-dkt font-sora text-[11.5px] px-2.5 py-1.5 rounded-[7px] whitespace-nowrap shadow-lg">
            {label}
          </div>
        </div>
      )}
    </div>
  )
}

// ── Entrada de área ──────────────────────────────────────────
function AreaLink({ area, active, collapsed, badge }: {
  area: Area
  active: boolean
  collapsed: boolean
  badge: { value: number; label: string } | null
}) {
  const tone = active
    ? 'bg-cyan-dim2 text-cyan-light border-cyan-border'
    : 'text-dkt2 border-transparent hover:bg-dk7 hover:text-dkt'

  if (collapsed) {
    return (
      <Tip label={badge ? `${area.label} · ${badge.value} ${badge.label}` : area.label}>
        <Link
          href={area.href}
          aria-label={badge ? `${area.label}, ${badge.value} ${badge.label}` : area.label}
          aria-current={active ? 'page' : undefined}
          className={`relative w-10 h-10 rounded-lg flex items-center justify-center border transition-all ${tone}`}
        >
          {ICONS[area.key]}
          {badge && <span aria-hidden="true" className="absolute top-1 right-1 w-2 h-2 rounded-full bg-brand-cyan" />}
        </Link>
      </Tip>
    )
  }

  return (
    <Link
      href={area.href}
      aria-current={active ? 'page' : undefined}
      className={`flex items-center gap-3 px-3 py-2 rounded-lg border transition-all font-sora ${tone}`}
    >
      <span className="shrink-0">{ICONS[area.key]}</span>
      <span className="flex-1 min-w-0">
        <span className={`block text-[13px] leading-tight ${active ? 'font-semibold' : 'text-dkt'}`}>{area.label}</span>
        <span className="block text-[11px] leading-tight mt-0.5 text-dkt2">{area.sub}</span>
      </span>
      {badge && (
        <span
          title={badge.label}
          className="shrink-0 min-w-[20px] px-1.5 rounded-full bg-brand-cyan text-dk8 text-[11px] font-bold text-center"
        >
          {badge.value}
          <span className="sr-only"> {badge.label}</span>
        </span>
      )}
    </Link>
  )
}

// ── Sidebar ──────────────────────────────────────────────────
export function Sidebar({ initialOrgState = DEFAULT_SIDEBAR_ORG_STATE }: { initialOrgState?: SidebarOrgState }) {
  const { collapsed, toggle } = useSidebarStore()
  // Sin useState: `useState(prop)` congela el valor en el primer montaje y no
  // vuelve a mirar la prop nunca mas. El logo y el contador de descubrimientos
  // llegan del layout en cada render del servidor, y quedaban ignorados hasta
  // recargar la pagina entera.
  const orgState = initialOrgState

  const activeKey = resolveLocation(usePathname()).area?.key ?? null

  const badgeOf = (key: AreaKey) => {
    const discoveries = orgState.showDiscoveries ? orgState.pendingDiscoveries ?? 0 : 0
    const deadlines = orgState.openIncidentDeadlines ?? 0
    if (key === 'sistemas' && discoveries > 0) return { value: discoveries, label: 'descubrimientos pendientes' }
    if (key === 'operacion' && deadlines > 0) return { value: deadlines, label: 'incidentes con plazo de notificación' }
    return null
  }

  return (
    <aside
      className={`relative flex-shrink-0 bg-dk8 border-r border-dkb flex flex-col h-full z-10 overflow-y-auto overflow-x-hidden transition-all duration-300 ease-in-out ${
        collapsed ? "w-[64px]" : "w-[228px]"
      }`}
    >
      {/* Borde derecho luminoso */}
      <div className="absolute top-0 right-0 bottom-0 w-[1px] bg-gradient-to-b from-transparent via-[#00adef28] to-transparent pointer-events-none" />

      <div className={`flex flex-col flex-1 relative z-20 ${collapsed ? "px-2 py-4" : "p-4"}`}>

        {/* Logo + toggle button */}
        <div className={`flex items-center mb-2 ${collapsed ? "flex-col gap-2" : "justify-between"}`}>
          <div className={`bg-white rounded-[11px] flex items-center justify-center shadow-[0_4px_12px_#004aad20] cursor-pointer transition-all ${
            collapsed ? "w-10 h-10 p-1.5" : "flex-1 p-2 h-[52px]"
          }`}>
            {collapsed
              ? <Image src="/compaas-ia-simbolo.png" alt="CompaaS IA" width={28} height={28} className="object-contain" />
              : <Image src="/compaas-ia.png" alt="CompaaS IA" width={125} height={36} className="h-9 w-auto object-contain" />
            }
          </div>
          <button
            onClick={toggle}
            title={collapsed ? "Expandir menú" : "Colapsar menú"}
            className={`flex items-center justify-center w-7 h-7 rounded-lg text-dktm hover:text-dkt hover:bg-dk7 transition-all border border-transparent hover:border-dkb ${
              collapsed ? "" : "ml-2 shrink-0"
            }`}
          >
            {collapsed ? <PanelLeftOpen size={14} /> : <PanelLeftClose size={14} />}
          </button>
        </div>

        {/* Nav */}
        <nav aria-label="Áreas" className={`flex flex-col flex-1 mt-3 gap-1 ${collapsed ? 'items-center' : ''}`}>
          {AREAS.map((area) => (
            <AreaLink
              key={area.key}
              area={area}
              active={area.key === activeKey}
              collapsed={collapsed}
              badge={badgeOf(area.key)}
            />
          ))}
        </nav>
      </div>

      {/* Org chip */}
      <div className={`border-t border-dkb relative z-20 shrink-0 ${collapsed ? "p-2" : "p-4"}`}>
        {collapsed ? (
          <Tip label={`${orgState.name} · ${orgState.role.toUpperCase()} · ${orgState.plan}`}>
            <div className="w-10 h-10 rounded-lg overflow-hidden shadow-[0_2px_8px_#00adef25] flex items-center justify-center cursor-pointer mx-auto shrink-0">
              {orgState.logo_url
                ? <Image src={orgState.logo_url} alt={orgState.name} width={40} height={40} className="w-full h-full object-cover" />
                : <div className="w-full h-full bg-gradient-to-br from-brand-cyan to-brand-blue flex items-center justify-center text-white font-sora text-[12px] font-bold">{orgState.initials}</div>
              }
            </div>
          </Tip>
        ) : (
          <div className="bg-dk7 rounded-[9px] border border-dkb p-2 flex items-center space-x-3 cursor-pointer hover:bg-dk6 transition-colors">
            <div className="w-[30px] h-[30px] rounded-lg overflow-hidden shadow-[0_2px_8px_#00adef25] flex items-center justify-center shrink-0">
              {orgState.logo_url
                ? <Image src={orgState.logo_url} alt={orgState.name} width={30} height={30} className="w-full h-full object-cover" />
                : <div className="w-full h-full bg-gradient-to-br from-brand-cyan to-brand-blue flex items-center justify-center text-white font-sora text-[12px] font-bold">{orgState.initials}</div>
              }
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-dkt font-sora text-[12px] font-medium leading-tight truncate">{orgState.name}</span>
              <span className="text-dkt2 font-plex text-[10px]">{orgState.role.toUpperCase()} · {orgState.plan}</span>
            </div>
          </div>
        )}
      </div>
    </aside>
  )
}
