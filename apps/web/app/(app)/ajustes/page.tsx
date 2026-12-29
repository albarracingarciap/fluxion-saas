'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { ClipboardList, GitBranch, Key, Loader2, MessageSquare, Plug, Settings, Shield, Webhook } from 'lucide-react'
import { useAuthStore } from '@/lib/store/authStore'
import { canSeeSettingsGroup, settingsGroupOf, type SettingsTab } from '@/lib/navigation/areas'
import { getRoleLabel } from '@/lib/auth/role-labels'
import { AuditoriaTab } from './tabs/auditoria'
import { SeguridadTab } from './tabs/seguridad'
import { ApiKeysTab } from './tabs/api-keys'
import { WebhooksTab } from './tabs/webhooks'
import { ConectoresTab } from './tabs/conectores'
import { CanalesTab } from './tabs/canales'
import { AprobacionesTab } from './tabs/aprobaciones'

const TAB_META: Record<SettingsTab, { label: string; icon: React.ReactNode }> = {
  aprobaciones: { label: 'Aprobaciones',          icon: <GitBranch     size={14} /> },
  conectores:   { label: 'Conectores',            icon: <Plug          size={14} /> },
  canales:      { label: 'Canales de aviso',      icon: <MessageSquare size={14} /> },
  api:          { label: 'API y desarrolladores', icon: <Key           size={14} /> },
  webhooks:     { label: 'Webhooks',              icon: <Webhook       size={14} /> },
  auditoria:    { label: 'Auditoría',             icon: <ClipboardList size={14} /> },
  seguridad:    { label: 'Seguridad',             icon: <Shield        size={14} /> },
}

/**
 * Configuración de la organización, repartida en tres pantallas de
 * Administración según `?tab=`. Lo personal está en Perfil: `next.config.mjs`
 * redirige allí las direcciones antiguas.
 */
export default function AjustesPage() {
  const { profile, organization } = useAuthStore()
  const router = useRouter()
  const tab = useSearchParams().get('tab')
  const group = settingsGroupOf(tab)

  if (!profile) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-6 h-6 text-brand-cyan animate-spin" />
      </div>
    )
  }

  if (!group || !canSeeSettingsGroup(profile, group)) {
    return (
      <div className="max-w-[1280px] w-full mx-auto">
        <div className="bg-ltcard border border-ltb rounded-[12px] p-7">
          <h1 className="font-sora font-bold text-[20px] text-ltt">{group?.label ?? 'Esta página no existe'}</h1>
          <p className="font-sora text-[13.5px] text-ltt2 mt-2">
            {group
              ? `Esta configuración solo la ven estos roles: ${group.roles.map((r) => getRoleLabel(r)).join(', ')}.`
              : 'Elige una opción de Administración en el menú.'}
          </p>
        </div>
      </div>
    )
  }

  const activeTab = tab as SettingsTab
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const org = organization as any
  const orgRetentionMonths = {
    audit_log:     org?.audit_log_retention_months     ?? 36,
    evidence:      org?.evidence_retention_months      ?? 84,
    personal_data: org?.personal_data_retention_months ?? 60,
  }

  return (
    <div className="max-w-[1280px] w-full mx-auto animate-fadein pb-10">
      <section className="bg-ltcard border border-ltb rounded-[14px] p-7 shadow-[0_4px_24px_rgba(0,74,173,0.04)] mb-7">
        <div className="flex items-center gap-2 mb-2">
          <Settings size={13} className="text-lttm" />
          <p className="font-plex text-[11px] uppercase tracking-[1px] text-lttm">Administración</p>
        </div>
        <h1 className="font-sora font-bold text-[32px] leading-none text-ltt">{group.label}</h1>
        <p className="font-sora text-[14px] text-ltt2 mt-3 max-w-[760px]">{group.description}</p>
      </section>

      <div className={group.tabs.length > 1 ? 'grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-6' : ''}>
        {group.tabs.length > 1 && (
          <nav
            aria-label={group.label}
            className="bg-ltcard rounded-[12px] border border-ltb shadow-[0_2px_12px_rgba(0,0,0,0.04)] p-2 lg:sticky lg:top-4 lg:self-start"
          >
            <ul className="flex lg:flex-col gap-0.5 overflow-x-auto lg:overflow-visible">
              {group.tabs.map((key) => {
                const isActive = key === activeTab
                return (
                  <li key={key} className="shrink-0 lg:w-full">
                    <button
                      type="button"
                      aria-current={isActive ? 'page' : undefined}
                      onClick={() => router.replace(`/ajustes?tab=${key}`, { scroll: false })}
                      className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-[8px] font-sora text-[13px] text-left transition-colors whitespace-nowrap ${
                        isActive
                          ? 'bg-cyan-dim text-brand-cyan font-medium'
                          : 'text-ltt2 hover:bg-ltbg hover:text-ltt'
                      }`}
                    >
                      <span className={isActive ? 'text-brand-cyan' : 'text-lttm'}>{TAB_META[key].icon}</span>
                      <span className="flex-1">{TAB_META[key].label}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </nav>
        )}

        <div className="min-w-0">
          {activeTab === 'aprobaciones' && <AprobacionesTab />}
          {activeTab === 'conectores'   && <ConectoresTab />}
          {activeTab === 'canales'      && <CanalesTab />}
          {activeTab === 'api'          && <ApiKeysTab />}
          {activeTab === 'webhooks'     && <WebhooksTab />}
          {activeTab === 'auditoria'    && <AuditoriaTab orgRetentionMonths={orgRetentionMonths} />}
          {activeTab === 'seguridad'    && <SeguridadTab />}
        </div>
      </div>
    </div>
  )
}
