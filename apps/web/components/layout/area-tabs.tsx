'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { isTabActive, visibleTabs } from '@/lib/navigation/areas'

/** Pestañas del área actual, con los avisos que lleva cada una. */
export function AreaTabs({
  role, roles, showDiscoveries, counts,
}: {
  role: string | null
  roles: string[]
  showDiscoveries: boolean
  /** Por dirección de la pestaña. */
  counts: Record<string, { value: number; label: string }>
}) {
  const pathname = usePathname()
  const currentTab = useSearchParams().get('tab')
  const tabs = visibleTabs(pathname, currentTab, { holder: { role, roles }, showDiscoveries })
  if (tabs.length === 0) return null

  return (
    <nav aria-label="Pantallas del área" className="bg-ltcard border-b border-ltb px-[26px] overflow-x-auto">
      <ul className="flex gap-1">
        {tabs.map((tab) => {
          const active = isTabActive(tab, pathname, currentTab)
          const count = counts[tab.href]
          return (
            <li key={tab.href} className="shrink-0">
              <Link
                href={tab.href}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-2 px-3 py-3 border-b-2 font-sora text-[13px] transition-colors ${
                  active
                    ? 'border-brand-cyan text-ltt font-semibold'
                    : 'border-transparent text-ltt2 hover:text-ltt hover:border-ltbl'
                }`}
              >
                {tab.label}
                {count && count.value > 0 && (
                  <span
                    title={count.label}
                    className="min-w-[20px] px-1.5 rounded-full bg-cyan-dim border border-cyan-border text-ltt font-sora text-[11px] font-bold text-center"
                  >
                    {count.value}
                    <span className="sr-only"> {count.label}</span>
                  </span>
                )}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
