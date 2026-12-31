'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import {
  AlertTriangle, CheckCircle2, Circle, Database, Download, FileDown, Hash, History, Loader2, Pencil, ShieldAlert,
} from 'lucide-react'

import type { ComposedSection } from '@/lib/documents/compose'
import { DOCUMENT_STATUS_LABELS } from '@/lib/documents/templates'

/**
 * Partes comunes de un documento con plantilla: el expediente de un sistema y
 * los documentos de la organización (C-04).
 */

const OPTIONAL_HINT = 'El Reglamento lo condiciona a que proceda; si no aplica a este sistema, déjalo así.'

const SOURCE_META: Record<string, { label: string; icon: React.ReactNode }> = {
  'derived:system':  { label: 'Ficha del sistema',  icon: <Database size={11} /> },
  'derived:fmea':    { label: 'FMEA y tratamiento', icon: <ShieldAlert size={11} /> },
  'derived:history': { label: 'Historial',          icon: <History size={11} /> },
  'derived:scope':   { label: 'Alcance',            icon: <Database size={11} /> },
  'derived:context': { label: 'Contexto',           icon: <Database size={11} /> },
  'derived:org':     { label: 'Organización',       icon: <Database size={11} /> },
  manual:            { label: 'Redacción propia',   icon: <Pencil size={11} /> },
}

// ── Una sección ───────────────────────────────────────────────────────────────

export function DocumentSection({ section, readOnly, onSave, onEditing, optionalHint = OPTIONAL_HINT }: {
  section: ComposedSection
  readOnly: boolean
  onSave: (text: string) => Promise<{ ok: true } | { error: string }>
  /** Avisa al abrir y cerrar la edición, para no enviar un documento con texto sin guardar. */
  onEditing?: (ref: string, editing: boolean) => void
  optionalHint?: string
}) {
  const router = useRouter()
  const [editing, setEditingState] = useState(false)
  const setEditing = (v: boolean) => { setEditingState(v); onEditing?.(section.ref, v) }
  const [text, setText] = useState(section.manual ?? '')
  const [error, setError] = useState<string | null>(null)
  const [pending, start] = useTransition()

  if (section.kind === 'heading') {
    return (
      <div className="pt-6 pb-1 flex items-baseline gap-2.5">
        <span className="font-plex text-[12px] text-brand-cyan">{section.ref}</span>
        <h2 className="font-fraunces text-[17px] text-ltt">{section.title}</h2>
      </div>
    )
  }

  function save() {
    setError(null)
    start(async () => {
      const res = await onSave(text)
      if ('error' in res) setError(res.error)
      else { setEditing(false); router.refresh() }
    })
  }

  const src = SOURCE_META[section.source]

  return (
    <div
      className={`border rounded-[10px] overflow-hidden ${
        section.missing ? 'border-orb bg-[var(--or-dim,#fff8ef)]' : 'border-ltb bg-ltcard'
      }`}
    >
      <div className="px-4 py-2.5 border-b border-ltb flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-plex text-[11px] text-lttm">{section.ref}</span>
            <span className="font-sora text-[13.5px] text-ltt font-semibold">{section.title}</span>
            {!section.required && (
              <span className="font-plex text-[9.5px] uppercase tracking-[0.4px] px-1.5 py-0.5 rounded-[4px] border border-ltb text-lttm">
                cuando proceda
              </span>
            )}
            {section.missing && (
              <span className="font-plex text-[9.5px] uppercase tracking-[0.4px] text-or flex items-center gap-1">
                <AlertTriangle size={10} /> sin cubrir
              </span>
            )}
          </div>
          <p className="font-sora text-[11.5px] text-lttm mt-1 leading-snug">{section.guidance}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {src && (
            <span className="font-plex text-[9.5px] uppercase tracking-[0.4px] text-lttm flex items-center gap-1">
              {src.icon} {src.label}
            </span>
          )}
          {!readOnly && !editing && (
            <button
              onClick={() => setEditing(true)}
              className="text-lttm hover:text-brand-cyan"
              title="Escribir o completar"
              aria-label={`Editar ${section.title}`}
            >
              <Pencil size={13} />
            </button>
          )}
        </div>
      </div>

      <div className="p-4 flex flex-col gap-3">
        {section.derived && (
          <div>
            <p className="font-plex text-[9.5px] uppercase tracking-[0.7px] text-lttm mb-1">
              Derivado automáticamente
            </p>
            <pre className="font-sora text-[12.5px] text-ltt whitespace-pre-wrap leading-relaxed m-0">
              {section.derived}
            </pre>
          </div>
        )}

        {editing && !readOnly ? (
          <div className="flex flex-col gap-2">
            <textarea
              value={text} onChange={(e) => setText(e.target.value)} rows={6} autoFocus aria-label={section.title}
              placeholder={section.derived
                ? 'Añade lo que el dato derivado no cubre…'
                : 'Redacta este apartado…'}
              className="w-full px-3 py-2 rounded-[8px] border border-ltb bg-ltbg font-sora text-[13px] text-ltt outline-none focus:border-brand-cyan resize-y"
            />
            {error && (
              <p className="text-re text-[12px] font-sora flex items-center gap-1.5">
                <AlertTriangle size={12} /> {error}
              </p>
            )}
            <div className="flex gap-2">
              <button
                onClick={save} disabled={pending}
                className="px-3 py-1.5 rounded-[7px] bg-brand-cyan text-white font-sora text-[12.5px] disabled:opacity-50 flex items-center gap-1.5"
              >
                {pending && <Loader2 size={12} className="animate-spin" />} Guardar
              </button>
              <button
                onClick={() => { setEditing(false); setText(section.manual ?? ''); setError(null) }}
                className="px-3 py-1.5 rounded-[7px] border border-ltb font-sora text-[12.5px] text-lttm"
              >
                Cancelar
              </button>
            </div>
          </div>
        ) : section.manual ? (
          <div>
            {section.derived && (
              <p className="font-plex text-[9.5px] uppercase tracking-[0.7px] text-lttm mb-1">
                Redactado
              </p>
            )}
            <p className="font-sora text-[13px] text-ltt whitespace-pre-wrap leading-relaxed">
              {section.manual}
            </p>
          </div>
        ) : !section.derived ? (
          <p className="font-sora text-[12.5px] text-lttm italic">
            Sin contenido. {section.required
              ? 'Es un apartado obligatorio.'
              : optionalHint}
          </p>
        ) : null}
      </div>
    </div>
  )
}

// ── Lo que falta ────────────────────────────────────────────────

export function DocumentGaps({ gaps }: { gaps: ReadonlyArray<{ ref: string; title: string }> }) {
  return gaps.length > 0 ? (
      <div className="border border-reb bg-red-dim rounded-[12px] p-4">
        <p className="font-sora text-[13px] text-re font-semibold flex items-center gap-1.5">
          <AlertTriangle size={14} />
          {gaps.length === 1 ? 'Falta 1 apartado obligatorio' : `Faltan ${gaps.length} apartados obligatorios`}
        </p>
        <ul className="mt-2 flex flex-col gap-1">
          {gaps.map((g) => (
            <li key={g.ref} className="font-sora text-[12.5px] text-ltt flex items-start gap-2">
              <Circle size={7} className="mt-1.5 shrink-0 text-re" />
              <span><span className="font-plex text-[11.5px] text-lttm">{g.ref}</span> · {g.title}</span>
            </li>
          ))}
        </ul>
        <p className="font-sora text-[11.5px] text-lttm mt-3">
          Esto es exactamente lo que un auditor echaría en falta, con la referencia
          que él usaría para pedirlo.
        </p>
      </div>
    ) : (
      <div className="border border-grb bg-[var(--gr-dim,#eefaf1)] rounded-[12px] p-4">
        <p className="font-sora text-[13px] text-gr font-semibold flex items-center gap-1.5">
          <CheckCircle2 size={14} /> Todos los apartados obligatorios están cubiertos
        </p>
      </div>
    )
}

// ── Entregables ─────────────────────────────────────────────────

export type DocumentRenderRow = {
  id: string
  rendered_at: string
  byte_size: number
  checksum_sha256: string
  gaps: Array<{ ref: string; title: string }>
  document_status: string
  rendered_by_name: string | null
  document_version: number
}

function formatBytes(b: number): string {
  if (b < 1024) return `${b} B`
  if (b < 1048576) return `${(b / 1024).toFixed(1)} KB`
  return `${(b / 1048576).toFixed(1)} MB`
}

const RENDERS_NOTE = 'Cada generación produce un PDF inmutable con su huella. Se registra como evidencia con caducidad, y no se puede borrar durante los diez años que exige el artículo 18.'

/** Sin `onGenerate`, solo se consultan y se descargan. */
export function DocumentRenders({ renders, onGenerate, rendering = false, note = RENDERS_NOTE }: {
  renders: DocumentRenderRow[]
  onGenerate?: () => void
  rendering?: boolean
  note?: string
}) {
  return (
    <div className="border border-ltb rounded-[12px] bg-ltcard p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <p className="font-plex text-[10px] uppercase tracking-[0.7px] text-lttm flex items-center gap-1.5">
            <FileDown size={12} /> Entregables
          </p>
          <p className="font-sora text-[12px] text-lttm mt-1 max-w-lg">
            {note}
          </p>
        </div>
        {onGenerate && (
          <button
            onClick={onGenerate} disabled={rendering}
            className="px-3.5 py-2 rounded-[8px] bg-brand-cyan text-white font-sora text-[13px] disabled:opacity-50 flex items-center gap-1.5 shrink-0"
          >
            {rendering ? <Loader2 size={13} className="animate-spin" /> : <FileDown size={13} />}
            Generar PDF
          </button>
        )}
      </div>

      {renders.length === 0 ? (
        <p className="font-sora text-[12.5px] text-lttm italic">
          Todavía no se ha generado ningún entregable.
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {renders.map((r) => (
            <div key={r.id} className="flex items-center justify-between gap-3 border border-ltb rounded-[8px] px-3 py-2">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-sora text-[12.5px] text-ltt">
                    {new Date(r.rendered_at).toLocaleString('es-ES')}
                  </span>
                  <span className="font-plex text-[10.5px] text-lttm">
                    v{r.document_version} · {DOCUMENT_STATUS_LABELS[r.document_status] ?? r.document_status}
                  </span>
                  <span className="font-plex text-[10.5px] text-lttm">{formatBytes(r.byte_size)}</span>
                  {r.gaps.length > 0 ? (
                    <span className="font-plex text-[9.5px] uppercase tracking-[0.4px] text-or">
                      incompleto · {r.gaps.length} apartados
                    </span>
                  ) : (
                    <span className="font-plex text-[9.5px] uppercase tracking-[0.4px] text-gr">
                      completo
                    </span>
                  )}
                </div>
                <div className="font-plex text-[10px] text-lttm flex items-center gap-1 mt-0.5 truncate">
                  <Hash size={9} className="shrink-0" />
                  {r.checksum_sha256.slice(0, 32)}…
                  {r.rendered_by_name && <span className="ml-1">· {r.rendered_by_name}</span>}
                </div>
              </div>
              <a
                href={`/api/documents/v1/renders/${r.id}/download`}
                className="shrink-0 px-2.5 py-1.5 rounded-[7px] border border-ltb font-sora text-[12px] text-lttm hover:text-brand-cyan hover:border-cyan-border flex items-center gap-1.5"
              >
                <Download size={12} /> Descargar
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
