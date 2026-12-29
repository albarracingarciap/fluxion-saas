'use client'

import { useEffect, useState } from 'react'
import { AlertCircle, Clock, Globe, Loader2, LogOut, Monitor, ShieldCheck, Smartphone } from 'lucide-react'
import { getActiveSessions, revokeSession } from '@/app/(app)/ajustes/actions'
import { formatRelative, parseUserAgent, type SessionInfo } from '@/app/(app)/ajustes/tabs/shared'

/** Dispositivos con la sesión abierta. La actual va primero y no se puede cerrar desde aquí. */
export function SesionesLista() {
  const [sessions, setSessions] = useState<SessionInfo[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [revokingId, setRevokingId] = useState<string | null>(null)

  async function load() {
    const res = await getActiveSessions()
    if ('error' in res) setError(res.error)
    else setSessions([...res.sessions].sort((a, b) => Number(b.isCurrent) - Number(a.isCurrent)))
    setLoading(false)
  }

  useEffect(() => { void load() }, [])

  async function handleRevoke(id: string) {
    setRevokingId(id)
    setError(null)
    const res = await revokeSession(id)
    if (res.error) setError(res.error)
    else await load()
    setRevokingId(null)
  }

  if (loading) return <Loader2 size={18} className="text-brand-cyan animate-spin" />

  return (
    <div className="space-y-2">
      {error && (
        <div className="flex items-start gap-2 bg-red-dim border border-reb text-re font-sora text-[12px] rounded-[8px] px-3 py-2">
          <AlertCircle size={13} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      <ul className="rounded-[10px] border border-ltb bg-ltbg divide-y divide-ltb">
        {sessions.map((s) => {
          const { browser, os } = parseUserAgent(s.user_agent)
          const Icon = /iPhone|Android|iPad/.test(s.user_agent ?? '') ? Smartphone : Monitor
          return (
            <li key={s.id} className="flex items-center justify-between gap-4 px-4 py-3">
              <div className="flex items-center gap-3 min-w-0">
                <Icon size={16} className="text-lttm shrink-0" />
                <div className="min-w-0">
                  <p className="flex items-center gap-2 flex-wrap font-sora text-[13px] font-medium text-ltt">
                    {browser} · {os}
                    {s.isCurrent && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-cyan-dim border border-cyan-border rounded-[4px] text-[11px] text-ltt2">
                        <ShieldCheck size={10} /> Esta sesión
                      </span>
                    )}
                  </p>
                  <p className="flex items-center gap-3 mt-0.5 flex-wrap font-sora text-[11.5px] text-lttm">
                    {s.ip && <span className="flex items-center gap-1"><Globe size={10} /> {s.ip}</span>}
                    <span className="flex items-center gap-1"><Clock size={10} /> {formatRelative(s.updated_at || s.created_at)}</span>
                  </p>
                </div>
              </div>
              {!s.isCurrent && (
                <button
                  type="button"
                  onClick={() => handleRevoke(s.id)}
                  disabled={revokingId !== null}
                  className="flex items-center gap-1.5 px-3 py-1.5 border border-ltb rounded-[7px] font-sora text-[12px] text-ltt2 hover:border-re hover:text-re transition-colors disabled:opacity-50 shrink-0"
                >
                  {revokingId === s.id ? <Loader2 size={12} className="animate-spin" /> : <LogOut size={12} />}
                  Cerrar
                </button>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
