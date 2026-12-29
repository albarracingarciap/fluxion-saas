'use client';

import React from 'react';

// ── Types ──────────────────────────────────────────────────────────────────────

export type SessionInfo = {
  id:         string
  created_at: string
  updated_at: string
  not_after:  string | null
  user_agent: string | null
  ip:         string | null
  isCurrent:  boolean
}

// ── UI helpers ─────────────────────────────────────────────────────────────────

export const inputCls =
  'w-full bg-ltcard border border-ltb rounded-[8px] px-3 py-2.5 text-[13.5px] text-ltt font-sora outline-none transition-all focus:border-brand-cyan focus:ring-[3px] focus:ring-brand-cyan/10 disabled:opacity-50 disabled:bg-ltcard2'

export const selectCls = inputCls + ' appearance-none pr-8 cursor-pointer'

export function SelectArrow() {
  return (
    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-lttm opacity-70">
      <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill="currentColor" viewBox="0 0 16 16">
        <path d="M7.247 11.14L2.451 5.658C1.885 5.013 2.345 4 3.204 4h9.592a1 1 0 0 1 .753 1.659l-4.796 5.48a1 1 0 0 1-1.506 0z"/>
      </svg>
    </div>
  )
}

export function SectionHeader({ icon, title, description }: {
  icon:        React.ReactNode
  title:       string
  description: string
}) {
  return (
    <div className="flex items-start gap-3 pb-5 border-b border-ltb mb-6">
      <div className="w-[34px] h-[34px] rounded-[9px] bg-ltcard2 border border-ltb flex items-center justify-center shrink-0 mt-0.5">
        {icon}
      </div>
      <div>
        <h2 className="font-sora text-[14px] font-semibold text-ltt">{title}</h2>
        <p className="font-sora text-[12px] text-lttm mt-0.5">{description}</p>
      </div>
    </div>
  )
}

export function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="flex items-center gap-1.5 text-[11px] font-plex uppercase tracking-[0.7px] text-ltt2 mb-1.5">
      {children}
    </label>
  )
}

export function Toggle({ enabled, onChange, label, description }: {
  enabled:      boolean
  onChange:     (v: boolean) => void
  label:        string
  description?: string
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!enabled)}
      className={`flex items-center gap-3 w-full px-4 py-3 rounded-[9px] border transition-all text-left ${
        enabled ? 'border-brand-cyan bg-cyan-dim' : 'border-ltb bg-ltcard2 hover:border-ltbl'
      }`}
    >
      <div className={`w-[36px] h-[20px] rounded-full relative shrink-0 transition-colors ${enabled ? 'bg-brand-cyan' : 'bg-ltbl'}`}>
        <div className={`absolute top-[3px] w-[14px] h-[14px] rounded-full bg-white shadow-sm transition-transform ${enabled ? 'translate-x-[18px]' : 'translate-x-[3px]'}`} />
      </div>
      <div>
        <div className="font-sora text-[13px] font-medium text-ltt">{label}</div>
        {description && <div className="font-sora text-[11.5px] text-lttm mt-0.5">{description}</div>}
      </div>
    </button>
  )
}

/** Per-tab save bar with inline status feedback */
export function SaveBar({
  loading,
  saved,
  error,
  onSave,
  hint,
}: {
  loading: boolean
  saved:   boolean
  error:   string | null
  onSave:  () => void
  hint?:   string
}) {
  return (
    <div className="flex items-center justify-between pt-5 mt-5 border-t border-ltb">
      <div className="text-[12px] font-sora text-lttm">
        {error  ? <span className="text-re">{error}</span>
        : saved  ? <span className="text-gr">✓ Cambios guardados</span>
        : hint   ? <span>{hint}</span>
        : <span>Los cambios son personales y no afectan a otros miembros.</span>}
      </div>
      <button
        type="button"
        onClick={onSave}
        disabled={loading}
        className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-brand-cyan to-brand-blue text-white rounded-[9px] font-sora text-[13px] font-medium shadow-[0_2px_14px_rgba(0,173,239,0.28)] hover:-translate-y-px transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:transform-none disabled:hover:shadow-none shrink-0"
      >
        {loading
          ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin inline-block" /> Guardando…</>
          : 'Guardar cambios'}
      </button>
    </div>
  )
}

/** Parse a User-Agent string into a readable device/browser label */
export function parseUserAgent(ua: string | null | undefined): { browser: string; os: string } {
  if (!ua) return { browser: 'Navegador desconocido', os: 'Sistema desconocido' }
  const browser =
    ua.includes('Edg/')       ? 'Microsoft Edge'  :
    ua.includes('OPR/')       ? 'Opera'            :
    ua.includes('Chrome/')    ? 'Chrome'           :
    ua.includes('Firefox/')   ? 'Firefox'          :
    ua.includes('Safari/')    ? 'Safari'           :
    ua.includes('curl')       ? 'API (curl)'       : 'Navegador'
  const os =
    ua.includes('Windows')    ? 'Windows'  :
    ua.includes('Mac OS X')   ? 'macOS'    :
    ua.includes('iPhone')     ? 'iPhone'   :
    ua.includes('iPad')       ? 'iPad'     :
    ua.includes('Android')    ? 'Android'  :
    ua.includes('Linux')      ? 'Linux'    : 'Sistema desconocido'
  return { browser, os }
}

export function formatRelative(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const mins  = Math.floor(diff / 60_000)
  const hours = Math.floor(diff / 3_600_000)
  const days  = Math.floor(diff / 86_400_000)
  if (mins  <  1) return 'Ahora mismo'
  if (mins  < 60) return `Hace ${mins} min`
  if (hours < 24) return `Hace ${hours} h`
  if (days  <  7) return `Hace ${days} días`
  return new Date(iso).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })
}
