'use client'


import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, FileText, AlertTriangle, Loader2, Info, FileDown, Stamp } from 'lucide-react'

import type { ComposedDocument } from '@/lib/documents/compose'
import {
  saveDocumentSection, changeDocumentStatus, reopenDocument, generateDocumentRender,
  type RenderRow, type GeneratedDocRow, type DocumentNotificationRow,
} from './actions'
import type { DocumentAction } from '@/lib/documents/lifecycle-rules'
import { DocumentGaps, DocumentRenders, DocumentSection } from '@/components/documents/document-parts'
import { DOCUMENT_STATUS_LABELS, type TemplateOption } from '@/lib/documents/templates'
import { ExpedienteTabs } from './expediente-tabs'
import { NotificationPanel } from './notification-panel'
import { ANNUAL_REVIEW_TEMPLATES, documentReviewDueOn } from '@/lib/evaluation-status/reevaluation'

// ── Pantalla ──────────────────────────────────────────────────────────────────

const FRAMEWORK_LABEL: Record<string, string> = {
  ai_act: 'AI Act', gdpr: 'RGPD', iso42001: 'ISO 42001',
}

export function ExpedienteClient({ doc, renders, templates, templateKey, aiSystemId, generados, inApprovalCircuit, notifications }: {
  doc: ComposedDocument
  renders: RenderRow[]
  generados: GeneratedDocRow[]
  templates: TemplateOption[]
  templateKey: string
  aiSystemId: string
  /** Tiene una solicitud pendiente en Aprobaciones (B11f: la única vía). */
  inApprovalCircuit: boolean
  /** Notificaciones del documento aprobado (FRIA, ficha para el registro UE; B17b). */
  notifications: DocumentNotificationRow[]
}) {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [pending, start] = useTransition()
  const [rendering, startRender] = useTransition()

  function generate() {
    setError(null)
    startRender(async () => {
      const res = await generateDocumentRender({ documentId: doc.document.id, aiSystemId, templateKey })
      if ('error' in res) setError(res.error)
      else router.refresh()
    })
  }

  const actual = templates.find((t) => t.key === templateKey)
  // Solo se edita en borrador (B09).
  const readOnly = doc.document.status !== 'draft'
  const status = doc.document.status
  const pct = Math.round(doc.completeness * 100)
  const barColor = pct === 100 ? 'bg-gr' : pct >= 60 ? 'bg-or' : 'bg-re'

  function changeStatus(action: DocumentAction) {
    setError(null)
    start(async () => {
      const res = await changeDocumentStatus({ documentId: doc.document.id, action, aiSystemId, templateKey })
      if ('error' in res) setError(res.error)
      else router.refresh()
    })
  }

  function reopen() {
    if (!window.confirm(
      `Se abrirá la versión ${doc.document.version + 1} en borrador con el mismo contenido. `
      + `La versión ${doc.document.version} aprobada queda como sustituida y sus PDF se conservan. ¿Continuar?`,
    )) return
    setError(null)
    start(async () => {
      const res = await reopenDocument({ documentId: doc.document.id, aiSystemId, templateKey })
      if ('error' in res) setError(res.error)
      else router.refresh()
    })
  }

  return (
    <div className="max-w-[1000px] w-full mx-auto flex flex-col gap-5 animate-fadein pb-16">
      <Link
        href={`/inventario/${aiSystemId}`}
        className="font-sora text-[12.5px] text-lttm hover:text-ltt flex items-center gap-1.5 w-fit"
      >
        <ArrowLeft size={14} /> {doc.system?.name ?? 'Sistema'}
      </Link>

      <div>
        <p className="font-plex text-[10px] uppercase tracking-[0.7px] text-lttm flex items-center gap-1.5">
          <FileText size={12} /> {FRAMEWORK_LABEL[actual?.framework ?? ''] ?? 'Cumplimiento'} · Expediente regulatorio
        </p>
        <h1 className="font-fraunces text-[26px] text-ltt mt-1">{actual?.title ?? doc.document.title}</h1>
        {actual?.description && (
          <p className="font-sora text-[13px] text-lttm mt-2 max-w-2xl">{actual.description}</p>
        )}
        <p className="font-sora text-[12.5px] text-lttm mt-2 max-w-2xl">
          Está organizado por los epígrafes de la norma, no por las pantallas de
          CompaaS IA, para que lo que falte se pueda citar por su número.
        </p>
      </div>

      <ExpedienteTabs templates={templates} templateKey={templateKey} aiSystemId={aiSystemId} />

      {actual && actual.mode !== 'redactar' && (
        <div className="flex items-start gap-2 rounded-[10px] border border-orb bg-ordim px-4 py-3 font-sora text-[12.5px] text-ltt2">
          <Info size={14} className="text-or shrink-0 mt-0.5" />
          <span>
            Según su clasificación y su rol en la cadena de valor, este documento
            {actual.mode === 'proveedor' ? ' ya no se redacta para este sistema: lo aporta el proveedor' : ' ya no aplica a este sistema'}.
            {' '}{actual.reason} Se conserva lo redactado.
          </span>
        </div>
      )}

      {/* Estado y cobertura */}
      <div className="border border-ltb rounded-[12px] bg-ltcard p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2.5">
            <span className="font-plex text-[10px] uppercase tracking-[0.7px] text-lttm">Estado</span>
            <span className="font-sora text-[13px] text-ltt font-semibold">
              {DOCUMENT_STATUS_LABELS[doc.document.status]}
            </span>
            <span className="font-plex text-[10.5px] text-lttm">
              · versión {doc.document.version} · plantilla v{doc.document.template_version}
              {status === 'approved' && doc.document.approved_at
                ? ` · aprobado el ${new Date(doc.document.approved_at).toLocaleDateString('es-ES')}`
                : ''}
            </span>
            {/* Revisión anual de la FRIA y la AISIA (B21b). */}
            {status === 'approved' && doc.document.approved_at && (ANNUAL_REVIEW_TEMPLATES as readonly string[]).includes(templateKey) && (() => {
              const revision = documentReviewDueOn(doc.document.approved_at)
              const vencida = revision < new Date().toISOString().slice(0, 10)
              return (
                <span className={`font-plex text-[10.5px] ${vencida ? 'text-re' : 'text-lttm'}`}>
                  · {vencida ? 'revisión anual vencida desde el' : 'revisión anual antes del'} {new Date(revision).toLocaleDateString('es-ES')}
                </span>
              )
            })()}
          </div>

          <div className="flex gap-2 flex-wrap">
            {status === 'draft' && (
              <button
                onClick={() => changeStatus('submit')} disabled={pending}
                className="px-3 py-1.5 rounded-[7px] border border-ltb font-sora text-[12.5px] text-lttm disabled:opacity-50 flex items-center gap-1.5"
              >
                {pending && <Loader2 size={12} className="animate-spin" />} Enviar a revisión
              </button>
            )}
            {status === 'in_review' && (
              <>
                <button
                  onClick={() => changeStatus('return')} disabled={pending}
                  className="px-3 py-1.5 rounded-[7px] border border-ltb font-sora text-[12.5px] text-lttm disabled:opacity-50"
                >
                  Volver a borrador
                </button>
                <span className="font-sora text-[12px] text-lttm self-center max-w-[320px]">
                  {inApprovalCircuit ? (
                    <>La aprobación se decide en <a href="/aprobaciones" className="text-brand-cyan hover:underline">Aprobaciones</a>, con la política de la organización.</>
                  ) : (
                    'Sin solicitud de aprobación abierta: vuelve a borrador y envíalo de nuevo.'
                  )}
                </span>
              </>
            )}
            {status === 'approved' && (
              <button
                onClick={reopen} disabled={pending}
                className="px-3 py-1.5 rounded-[7px] border border-ltb font-sora text-[12.5px] text-lttm disabled:opacity-50"
              >
                Reabrir (versión nueva)
              </button>
            )}
          </div>
        </div>

        {status === 'in_review' && (
          <p className="font-sora text-[12px] text-lttm flex items-center gap-1.5">
            <Info size={12} className="shrink-0" />
            En revisión no se edita. Para cambiar algo, vuelve a borrador.
          </p>
        )}

        <div className="flex items-center gap-3">
          <div className="h-1.5 flex-1 rounded-full bg-ltb overflow-hidden">
            <div className={`h-full ${barColor}`} style={{ width: `${pct}%` }} />
          </div>
          <span className="font-plex text-[11px] text-lttm shrink-0">
            {pct}% de los apartados obligatorios
          </span>
        </div>

        {error && (
          <p className="text-re text-[12px] font-sora flex items-center gap-1.5">
            <AlertTriangle size={12} /> {error}
          </p>
        )}

        {doc.staleSince && (
          <p className="font-sora text-[12px] text-or flex items-center gap-1.5">
            <Info size={12} className="shrink-0" />
            La ficha del sistema cambió el {new Date(doc.staleSince).toLocaleDateString('es-ES')},
            después de la última edición del expediente. Revisa los apartados derivados.
          </p>
        )}
      </div>

      {/* DP-12: redactada como buena práctica; no se notifica a la autoridad. */}
      {actual?.mode === 'no_aplica' && actual.voluntary ? (
        <div className="border border-ltb bg-ltcard2 rounded-[12px] p-4 font-sora text-[12.5px] text-ltt2">
          <span className="font-semibold text-ltt">Redactada como buena práctica.</span> No la exige el AI Act para este
          sistema: no cuenta como obligación, no se notifica a la autoridad y no exige revisión anual. {actual.reason}
        </div>
      ) : (
        <NotificationPanel
          templateKey={templateKey}
          documentId={doc.document.id}
          aiSystemId={aiSystemId}
          status={doc.document.status}
          notifications={notifications}
        />
      )}

      {/* Lo que falta — el producto real de esta pantalla */}
      <DocumentGaps gaps={doc.gaps} />

      <DocumentRenders renders={renders} onGenerate={generate} rendering={rendering} />

      <DocumentosGenerados docs={generados} />

      <div className="flex flex-col gap-3">
        {doc.sections.map((s) => (
          <DocumentSection
            key={s.ref}
            section={s}
            readOnly={readOnly}
            onSave={(text) => saveDocumentSection({ documentId: doc.document.id, ref: s.ref, text, aiSystemId, templateKey })}
          />
        ))}
      </div>
    </div>
  )
}

// ── Registros generados por la plataforma ───────────────────────────────────

function tamano(bytes: number | null) {
  if (!bytes) return null
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function DocumentosGenerados({ docs }: { docs: GeneratedDocRow[] }) {
  if (!docs.length) return null

  return (
    <div className="border border-ltb rounded-[12px] bg-ltcard p-5">
      <div className="mb-3">
        <p className="font-plex text-[10px] uppercase tracking-[0.7px] text-lttm flex items-center gap-1.5">
          <Stamp size={12} /> Registros generados
        </p>
        <p className="font-sora text-[12px] text-lttm mt-1 max-w-2xl">
          Documentos que produce la plataforma a partir de lo que ya ocurrió: no se
          redactan ni se editan. Un acta de aprobación sale de los votos registrados,
          así que no puede decir algo distinto de lo que pasó.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        {docs.map((d) => (
          <div
            key={d.id}
            className="flex items-center justify-between gap-4 rounded-[9px] border border-ltb bg-ltcard2 px-4 py-2.5"
          >
            <div className="min-w-0">
              <p className="font-sora text-[12.5px] text-ltt">{d.title}</p>
              <p className="font-sora text-[11.5px] text-lttm mt-0.5">
                {d.templateName}
                {' · '}
                {new Date(d.createdAt).toLocaleString('es-ES', {
                  day: '2-digit', month: 'short', year: 'numeric',
                  hour: '2-digit', minute: '2-digit',
                })}
                {tamano(d.byteSize) ? ` · ${tamano(d.byteSize)}` : ''}
              </p>
            </div>

            {d.renderId ? (
              <a
                href={`/api/documents/v1/renders/${d.renderId}/download`}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-[7px] border border-ltb font-sora text-[12px] text-lttm hover:text-ltt shrink-0"
              >
                <FileDown size={13} /> Descargar
              </a>
            ) : (
              // El documento existe pero su PDF no llegó a generarse. Se dice, en
              // lugar de enseñar un botón que no lleva a ninguna parte.
              <span className="font-sora text-[11.5px] text-or shrink-0">Sin PDF generado</span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
