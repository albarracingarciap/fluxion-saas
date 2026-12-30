'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Check, X, MinusCircle, Clock, ChevronDown, ChevronRight, UserCheck, FileText } from 'lucide-react'

import { approvalObjectTypeLabel, type ApprovalApproverOptions } from '@/lib/approvals/catalog'
import {
  decideApproval, cancelApproval, getApprovalDecisions,
  type ApprovalRequestRow, type ApprovalDecisionRow,
} from './actions'
import { getApprovalApproverOptions } from '../ajustes/actions'
import { Delegaciones } from '../ajustes/tabs/aprobaciones'

const MOTIVO_LABELS: Record<string, string> = {
  role:       'Te corresponde por tu rol',
  profile:    'Estás designado en la política',
  committee:  'Eres miembro del comité',
  delegation: 'Por delegación',
}

const DECISION_LABELS: Record<string, string> = {
  approved:  'Aprobó',
  rejected:  'Rechazó',
  abstained: 'Se abstuvo',
}

/** En un paso de consulta, el voto es un dictamen (B11d). */
const DICTAMEN_LABELS: Record<string, string> = {
  approved: 'Emitió un dictamen favorable',
  rejected: 'Emitió un dictamen desfavorable',
}

function tipoLabel(t: string) {
  return approvalObjectTypeLabel(t)
}

function fecha(iso: string | null) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('es-ES', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  })
}

// ── Histórico de una solicitud ──────────────────────────────────────────────

function Historico({ requestId }: { requestId: string }) {
  const [filas, setFilas] = useState<ApprovalDecisionRow[] | null>(null)

  if (filas === null) {
    getApprovalDecisions(requestId).then(setFilas)
    return <p className="font-sora text-[12px] text-lttm mt-3">Cargando histórico…</p>
  }

  if (!filas.length) {
    return <p className="font-sora text-[12px] text-lttm mt-3">Todavía no ha decidido nadie.</p>
  }

  return (
    <div className="mt-3 flex flex-col gap-1.5">
      {filas.map((d, i) => (
        <div key={i} className="flex items-start gap-2 font-sora text-[12px] text-ltt2">
          <span className="text-lttm shrink-0">Paso {d.position} ·</span>
          <span>
            <strong className="text-ltt">{d.actor_name ?? 'Alguien'}</strong>{' '}
            {((d.consultation ? DICTAMEN_LABELS[d.decision] : undefined) ?? DECISION_LABELS[d.decision])?.toLowerCase() ?? d.decision}
            {d.on_behalf_name && (
              <span className="text-lttm"> · por cuenta de {d.on_behalf_name}</span>
            )}
            <span className="text-lttm"> · {fecha(d.decided_at)}</span>
            {d.reason && <span className="block text-lttm mt-0.5">«{d.reason}»</span>}
          </span>
        </div>
      ))}
    </div>
  )
}

// ── Tarjeta ─────────────────────────────────────────────────────────────────

function Tarjeta({ row, decidible, cancelable, onAviso }: {
  row: ApprovalRequestRow
  decidible: boolean
  cancelable: boolean
  /** Lo muestra la pantalla: al decidir, la tarjeta sale de la lista (C-05). */
  onAviso: (aviso: string | null) => void
}) {
  const router = useRouter()
  const [abierto, setAbierto] = useState(false)
  const [motivo, setMotivo] = useState('')
  const [pidiendoMotivo, setPidiendoMotivo] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pendiente, startTransition] = useTransition()
  // Paso de consulta (B11d): dictamen favorable o desfavorable, siempre con
  // texto, que consta pero no decide.
  const consulta = row.current_step?.kind === 'consultation'
  const [dictando, setDictando] = useState(false)

  function decidir(decision: 'approved' | 'rejected' | 'abstained') {
    if (consulta && !motivo.trim()) {
      setDictando(true)
      return
    }
    if (decision === 'rejected' && !motivo.trim()) {
      setPidiendoMotivo(true)
      return
    }
    setError(null)
    onAviso(null)
    startTransition(async () => {
      const r = await decideApproval({ requestId: row.id, decision, reason: motivo || undefined })
      if ('error' in r) { setError(r.error); return }
      // El voto ya esta registrado aunque algo posterior falle —el acta, el
      // cambio de estado del objeto—. Se enseña el aviso sin deshacer nada.
      if (r.aviso) onAviso(r.aviso)
      setPidiendoMotivo(false)
      setDictando(false)
      setMotivo('')
      router.refresh()
    })
  }

  function cancelar() {
    const razon = prompt('¿Por qué se cancela esta solicitud?')
    if (!razon?.trim()) return
    startTransition(async () => {
      const r = await cancelApproval(row.id, razon)
      if (r.error) { setError(r.error); return }
      if (r.aviso) onAviso(r.aviso)
      router.refresh()
    })
  }

  return (
    <div className="border border-ltb rounded-[12px] bg-ltcard p-4">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-sora text-[13.5px] font-semibold text-ltt">
              {row.object_label ?? tipoLabel(row.object_type)}
            </span>
            {row.object_label && (
              <span className="rounded-[5px] bg-ltcard2 border border-ltb px-1.5 py-0.5 font-plex text-[9.5px] uppercase tracking-[0.6px] text-lttm">
                {tipoLabel(row.object_type)}
              </span>
            )}
            {row.status !== 'pending' && (
              <span className={`rounded-[5px] px-1.5 py-0.5 font-plex text-[9.5px] uppercase tracking-[0.6px] ${
                row.status === 'approved' ? 'bg-emerald-50 text-emerald-700'
                : row.status === 'rejected' ? 'bg-red-50 text-red-700'
                : 'bg-ltcard2 text-lttm'
              }`}>
                {row.status === 'approved' ? 'Aprobada' : row.status === 'rejected' ? 'Rechazada' : 'Cancelada'}
              </span>
            )}
          </div>

          <p className="font-sora text-[12px] text-lttm mt-1">
            {row.policy_name ?? 'Sin política'} · Paso {row.current_position} de {row.total_steps}
            {row.status === 'pending' && consulta && ' (consulta)'}
            {!consulta && row.quorum > 1 && ` · ${row.approvals_in_step} de ${row.quorum} votos`}
            {' · '}Solicitada por {row.requested_by_name ?? 'alguien'} el {fecha(row.requested_at)}
            {row.status === 'pending' && row.expires_at && ` · Caduca el ${fecha(row.expires_at)}`}
          </p>

          {row.can_decide && (
            <p className="font-sora text-[11.5px] text-cyan-700 mt-1.5 flex items-center gap-1.5">
              <UserCheck size={12} />
              {MOTIVO_LABELS[row.can_decide] ?? row.can_decide}
            </p>
          )}

          {row.closed_reason && (
            <p className="font-sora text-[11.5px] text-lttm mt-1.5">Motivo: «{row.closed_reason}»</p>
          )}

          {row.status === 'pending' && row.current_step?.fallback && (
            <p className="font-sora text-[11.5px] text-amber-700 mt-1.5">
              {row.current_step.resolved_from?.approver_type === 'function'
                ? 'La función de gobierno de la política está sin designar'
                : 'El comité de la política no está constituido o no tiene miembros con voto'}
              : decide el rol de respaldo.
            </p>
          )}

          {row.object_href && (
            <a
              href={row.object_href}
              className="inline-flex items-center gap-1.5 font-sora text-[12px] text-cyan-700 hover:underline mt-2 mr-4"
            >
              Ver {tipoLabel(row.object_type).toLowerCase()} →
            </a>
          )}

          {row.minutes_render_id && (
            <a
              href={`/api/documents/v1/renders/${row.minutes_render_id}/download`}
              className="inline-flex items-center gap-1.5 font-sora text-[12px] text-cyan-700 hover:underline mt-2"
            >
              <FileText size={13} /> Descargar acta
            </a>
          )}

          <button
            onClick={() => setAbierto(!abierto)}
            className="flex items-center gap-1 font-sora text-[12px] text-lttm hover:text-ltt mt-2"
          >
            {abierto ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
            Histórico de decisiones
          </button>

          {abierto && <Historico requestId={row.id} />}
        </div>

        {decidible && consulta && (
          <div className="flex flex-col items-end gap-1.5 shrink-0">
            <button
              onClick={() => setDictando(true)}
              disabled={pendiente}
              title="Tu dictamen consta en la solicitud; decide el paso siguiente"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-[7px] border border-cyan-border bg-cyan-dim2 font-sora text-[12px] text-cyan-700 hover:bg-cyan-dim disabled:opacity-50"
            >
              <FileText size={13} /> Emitir dictamen
            </button>
            {cancelable && (
              <button onClick={cancelar} className="font-sora text-[11.5px] text-lttm hover:text-red-600">
                Cancelar solicitud
              </button>
            )}
          </div>
        )}

        {decidible && !consulta && (
          <div className="flex flex-col items-end gap-1.5 shrink-0">
            <div className="flex gap-1.5">
              <button
                onClick={() => decidir('approved')}
                disabled={pendiente}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-[7px] border border-emerald-200 bg-emerald-50 font-sora text-[12px] text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
              >
                <Check size={13} /> Aprobar
              </button>
              <button
                onClick={() => decidir('rejected')}
                disabled={pendiente}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-[7px] border border-red-200 bg-red-50 font-sora text-[12px] text-red-700 hover:bg-red-100 disabled:opacity-50"
              >
                <X size={13} /> Rechazar
              </button>
              <button
                onClick={() => decidir('abstained')}
                disabled={pendiente}
                title="Consta, pero no acerca la aprobación"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-[7px] border border-ltb bg-ltcard2 font-sora text-[12px] text-lttm hover:text-ltt disabled:opacity-50"
              >
                <MinusCircle size={13} /> Abstenerse
              </button>
            </div>
            {cancelable && (
              <button onClick={cancelar} className="font-sora text-[11.5px] text-lttm hover:text-red-600">
                Cancelar solicitud
              </button>
            )}
          </div>
        )}

        {!decidible && cancelable && row.status === 'pending' && (
          <div className="shrink-0">
            <button
              onClick={cancelar}
              disabled={pendiente}
              title="El objeto vuelve a borrador y se avisa a quien tenía que decidir"
              className="px-3 py-1.5 rounded-[7px] border border-ltb bg-ltcard2 font-sora text-[12px] text-lttm hover:text-red-600 disabled:opacity-50"
            >
              Cancelar solicitud
            </button>
          </div>
        )}
      </div>

      {dictando && (
        <div className="mt-3 border-t border-ltb pt-3">
          <label className="block font-plex text-[10px] uppercase tracking-[0.7px] text-ltt2 mb-1.5">
            Dictamen
          </label>
          <textarea
            className="w-full bg-ltbg border border-ltb rounded-lg px-3 py-2 text-[13px] text-ltt font-sora outline-none focus:border-brand-cyan"
            rows={3}
            value={motivo}
            placeholder="Tu opinión fundada: la leerá quien decida en el paso siguiente"
            onChange={(e) => setMotivo(e.target.value)}
          />
          <p className="font-sora text-[11px] text-lttm mt-1">
            Un dictamen no aprueba ni rechaza: consta en la solicitud y en el acta, y la solicitud pasa al paso siguiente.
          </p>
          <div className="flex justify-end gap-2 mt-2">
            <button
              onClick={() => { setDictando(false); setMotivo('') }}
              className="px-3 py-1.5 rounded-[7px] border border-ltb font-sora text-[12px] text-lttm"
            >
              Cancelar
            </button>
            <button
              onClick={() => decidir('rejected')}
              disabled={pendiente || !motivo.trim()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-[7px] border border-red-200 bg-red-50 font-sora text-[12px] text-red-700 disabled:opacity-50"
            >
              <X size={13} /> Desfavorable
            </button>
            <button
              onClick={() => decidir('approved')}
              disabled={pendiente || !motivo.trim()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-[7px] border border-emerald-200 bg-emerald-50 font-sora text-[12px] text-emerald-700 disabled:opacity-50"
            >
              <Check size={13} /> Favorable
            </button>
          </div>
        </div>
      )}

      {pidiendoMotivo && (
        <div className="mt-3 border-t border-ltb pt-3">
          <label className="block font-plex text-[10px] uppercase tracking-[0.7px] text-ltt2 mb-1.5">
            Motivo del rechazo
          </label>
          <textarea
            className="w-full bg-ltbg border border-ltb rounded-lg px-3 py-2 text-[13px] text-ltt font-sora outline-none focus:border-brand-cyan"
            rows={2}
            value={motivo}
            placeholder="Qué hay que corregir para que esto pueda aprobarse"
            onChange={(e) => setMotivo(e.target.value)}
          />
          <div className="flex justify-end gap-2 mt-2">
            <button
              onClick={() => { setPidiendoMotivo(false); setMotivo('') }}
              className="px-3 py-1.5 rounded-[7px] border border-ltb font-sora text-[12px] text-lttm"
            >
              Cancelar
            </button>
            <button
              onClick={() => decidir('rejected')}
              disabled={pendiente || !motivo.trim()}
              className="px-3 py-1.5 rounded-[7px] bg-red-600 font-sora text-[12px] text-white disabled:opacity-50"
            >
              Confirmar rechazo
            </button>
          </div>
        </div>
      )}

      {error && (
        <p className="font-sora text-[12px] text-red-700 mt-2">{error}</p>
      )}
    </div>
  )
}

// ── Pantalla ────────────────────────────────────────────────────────────────

type Pestana = 'decidir' | 'mias' | 'delegaciones' | 'historico'

function DelegacionesPestana() {
  const [opciones, setOpciones] = useState<ApprovalApproverOptions | null>(null)
  if (opciones === null) {
    getApprovalApproverOptions().then(setOpciones)
    return <p className="font-sora text-[12.5px] text-lttm">Cargando…</p>
  }
  return <Delegaciones opciones={opciones} />
}

export function AprobacionesClient({ pendientes, historico, mias, puedeCancelarTodas }: {
  pendientes: ApprovalRequestRow[]
  historico:  ApprovalRequestRow[]
  /** Solicitudes pendientes que he abierto yo (B11c). */
  mias:       ApprovalRequestRow[]
  /** Administrador o Responsable del SGAI: cancelan cualquier solicitud. */
  puedeCancelarTodas: boolean
}) {
  const [pestana, setPestana] = useState<Pestana>('decidir')
  const [aviso, setAviso] = useState<string | null>(null)

  const filas = pestana === 'decidir' ? pendientes : pestana === 'mias' ? mias : historico

  return (
    <div className="flex flex-col gap-5">
      <div className="flex gap-1.5 flex-wrap">
        {([
          ['decidir', `Me toca decidir (${pendientes.length})`],
          ['mias', `Mis solicitudes (${mias.length})`],
          ['delegaciones', 'Delegaciones'],
          ['historico', 'Histórico'],
        ] as const).map(([k, label]) => (
          <button
            key={k}
            onClick={() => setPestana(k)}
            className={`px-3 py-1.5 rounded-[7px] border font-sora text-[12.5px] transition-colors ${
              pestana === k
                ? 'border-cyan-border bg-cyan-dim2 text-cyan-700'
                : 'border-ltb bg-ltcard2 text-lttm hover:border-ltb2'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {aviso && (
        <div role="alert" className="flex items-start gap-3 rounded-[10px] border border-amber-200 bg-amber-50 px-4 py-3">
          <p className="flex-1 font-sora text-[12.5px] text-amber-800">{aviso}</p>
          <button type="button" onClick={() => setAviso(null)} aria-label="Cerrar el aviso" className="shrink-0 text-amber-800">
            <X size={14} />
          </button>
        </div>
      )}

      {pestana === 'delegaciones' ? (
        <DelegacionesPestana />
      ) : filas.length === 0 ? (
        <div className="border border-ltb rounded-[12px] bg-ltcard px-5 py-8 text-center">
          <Clock size={20} className="text-lttm mx-auto mb-2" />
          <p className="font-sora text-[13px] text-ltt">
            {pestana === 'decidir' ? 'No tienes nada pendiente de decidir.'
              : pestana === 'mias' ? 'No tienes solicitudes abiertas.'
              : 'Todavía no hay solicitudes cerradas.'}
          </p>
          {pestana === 'decidir' && (
            <p className="font-sora text-[12px] text-lttm mt-1">
              Aquí aparecerá lo que te corresponda por tu rol, por designación, por comité
              o por delegación.
            </p>
          )}
          {pestana === 'mias' && (
            <p className="font-sora text-[12px] text-lttm mt-1">
              Lo que envíes a aprobación aparecerá aquí mientras esté pendiente. Puedes cancelarlo:
              el objeto vuelve a borrador.
            </p>
          )}
        </div>
      ) : (
        filas.map((row) => (
          <Tarjeta
            key={row.id}
            row={row}
            onAviso={setAviso}
            decidible={pestana === 'decidir'}
            cancelable={row.status === 'pending' && (pestana === 'mias' || puedeCancelarTodas)}
          />
        ))
      )}
    </div>
  )
}
