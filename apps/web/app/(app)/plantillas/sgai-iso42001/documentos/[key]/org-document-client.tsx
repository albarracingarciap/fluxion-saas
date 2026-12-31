'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { AlertTriangle, ArrowLeft, FileText, History, Info, Loader2 } from 'lucide-react'

import {
  DocumentGaps, DocumentRenders, DocumentSection, type DocumentRenderRow,
} from '@/components/documents/document-parts'
import { DOCUMENT_STATUS_LABELS } from '@/lib/documents/templates'
import { SCOPE_DOC_KEY } from '@/lib/documents/org-scope'
import { SYSTEM_DOC_KEY } from '@/lib/documents/org-system'
import { ORG_DOCUMENTS_HREF, PROCEDURE_KEY, PROCEDURE_STARTER_NOTES } from '@/lib/documents/org-procedures'
import {
  discardOrgProcedure, generateOrgDocumentPdf, newOrgDocumentVersion, renameOrgProcedure, retireOrgProcedure,
  returnOrgDocument, saveOrgDocumentSection, startOrgDocument, submitOrgDocument, type OrgDocumentView,
} from '../actions'
import { ProcedureForm } from './procedure-actions'

const fecha = (d: string) => new Date(d).toLocaleDateString('es-ES')
const boton = 'px-3.5 py-2 rounded-[8px] border border-ltb font-sora text-[12.5px] text-ltt hover:bg-ltcard2 disabled:opacity-50 inline-flex items-center gap-1.5'
const botonPrincipal = 'px-4 py-2 rounded-[8px] bg-gradient-to-br from-[#00adef] to-[#33c3f5] text-white font-sora text-[12.5px] font-medium disabled:opacity-60 inline-flex items-center gap-1.5'

export function OrgDocumentClient({ view, renders, inApprovalCircuit }: {
  view: OrgDocumentView
  renders: DocumentRenderRow[]
  inApprovalCircuit: boolean
}) {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [pending, start] = useTransition()
  const [rendering, startRender] = useTransition()
  // Apartados abiertos en edición: no se envía un documento con texto sin guardar.
  const [abiertos, setAbiertos] = useState<readonly string[]>([])

  // Cambiar el nombre o retirar, solo en los procedimientos propios (C-25).
  const [form, setForm] = useState<'rename' | 'retire' | null>(null)

  const { doc, canEdit } = view
  const esProcedimiento = view.key === PROCEDURE_KEY
  const status = doc?.document.status

  function run(accion: () => Promise<{ ok: true } | { error: string }>, transicion = start, despues?: () => void) {
    setError(null)
    transicion(async () => {
      const res = await accion()
      if ('error' in res) setError(res.error)
      else { despues?.(); router.refresh() }
    })
  }

  const cabecera = (
    <>
      <Link href={ORG_DOCUMENTS_HREF} className="font-sora text-[12.5px] text-lttm hover:text-ltt flex items-center gap-1.5 w-fit">
        <ArrowLeft aria-hidden="true" size={14} /> Documentos de la organización
      </Link>
      <header>
        <p className="font-plex text-[11px] uppercase tracking-[1px] text-lttm flex items-center gap-1.5">
          <FileText aria-hidden="true" size={13} /> {view.legalRef}
        </p>
        <h1 className="font-sora font-bold text-[30px] leading-tight text-ltt mt-2">{view.title}</h1>
        {view.description && <p className="font-sora text-[14px] text-ltt2 mt-2 max-w-[760px]">{view.description}</p>}
      </header>
    </>
  )
  const aviso = error && (
    <p role="alert" className="text-re text-[12.5px] font-sora flex items-start gap-1.5">
      <AlertTriangle aria-hidden="true" size={13} className="shrink-0 mt-0.5" /> {error}
    </p>
  )

  if (!doc || !status) {
    return (
      <div className="max-w-[1000px] w-full mx-auto flex flex-col gap-5 animate-fadein pb-16">
        {cabecera}
        <div className="border border-ltb rounded-[12px] bg-ltcard p-5 flex flex-col gap-3 items-start">
          <p className="font-sora text-[15px] font-semibold text-ltt">Este documento no se ha empezado</p>
          <p className="font-sora text-[13px] text-ltt2 max-w-[640px]">
            Se redacta por apartados, con una guía en cada uno. Puedes guardarlo a medias y enviarlo a aprobación cuando
            estén los obligatorios.
            {view.key === SCOPE_DOC_KEY && ' El texto de alcance de la Declaración de Aplicabilidad, si lo hay, se copia en el primer apartado; los sistemas y el contexto los pone la aplicación.'}
            {view.key === SYSTEM_DOC_KEY && ' Los procesos empiezan con un texto de partida que tienes que revisar y adaptar a la organización; los comités, las funciones y las aprobaciones los pone la aplicación.'}
            {PROCEDURE_STARTER_NOTES[view.key] && ` ${PROCEDURE_STARTER_NOTES[view.key]}`}
          </p>
          {canEdit ? (
            <button type="button" className={botonPrincipal} disabled={pending} onClick={() => run(() => startOrgDocument(view.key))}>
              {pending && <Loader2 size={13} className="animate-spin" />} Empezar documento
            </button>
          ) : (
            <p className="font-sora text-[12.5px] text-lttm">Lo redactan el Administrador, el Responsable del SGAI, el CAIO y el Analista de cumplimiento.</p>
          )}
          {aviso}
        </div>
      </div>
    )
  }

  const id = doc.document.id
  const esVigente = id === view.currentId
  const vigente = view.versions.find((v) => v.id === view.currentId)
  const enPreparacion = view.versions.find((v) => v.id === view.workingId)
  // Lo que se retiró es la última versión aprobada.
  const retirada = view.retired ? view.versions.find((v) => v.approvedAt)?.id : undefined
  const readOnly = !canEdit || status !== 'draft'
  const pct = Math.round(doc.completeness * 100)
  const datos = view.key === SYSTEM_DOC_KEY ? 'Los comités, las funciones, las aprobaciones y los documentos vigentes' : 'Los sistemas del alcance y el contexto'
  const vencida = view.reviewDue !== null && view.reviewDue < new Date().toISOString().slice(0, 10)

  function nuevaVersion() {
    const n = (vigente?.version ?? 0) + 1
    if (!window.confirm(
      `Se abrirá la versión ${n} en borrador con el mismo contenido. `
      + `La versión ${vigente?.version} sigue vigente hasta que se apruebe la nueva. ¿Continuar?`,
    )) return
    // Sin `?version=`, la página muestra la que se prepara.
    run(() => newOrgDocumentVersion(id), start, () => router.replace(view.href))
  }

  function descartar() {
    if (!window.confirm(vigente
      ? `Se borrará el borrador de la versión ${doc!.document.version}. La versión ${vigente.version} sigue vigente. ¿Continuar?`
      : 'Se borrará el borrador de este procedimiento con todo su contenido. ¿Continuar?')) return
    run(() => discardOrgProcedure(id), start, () => router.replace(vigente ? view.href : ORG_DOCUMENTS_HREF))
  }

  return (
    <div className="max-w-[1000px] w-full mx-auto flex flex-col gap-5 animate-fadein pb-16">
      {cabecera}

      <div className="border border-ltb rounded-[12px] bg-ltcard p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <p className="font-sora text-[13px] text-ltt2">
            <span className="font-semibold text-ltt">{esVigente ? 'Vigente' : doc.document.id === retirada ? 'Retirado' : DOCUMENT_STATUS_LABELS[status]}</span>
            {' · versión '}{doc.document.version}
            {doc.document.approved_at && ` · aprobada el ${fecha(doc.document.approved_at)}`}
          </p>
          {canEdit && (
            <div className="flex gap-2 flex-wrap">
              {status === 'draft' && (
                <button type="button" className={botonPrincipal} disabled={pending || abiertos.length > 0} onClick={() => run(() => submitOrgDocument(id))}>
                  {pending && <Loader2 size={13} className="animate-spin" />} Enviar a aprobación
                </button>
              )}
              {status === 'in_review' && (
                <button type="button" className={boton} disabled={pending} onClick={() => run(() => returnOrgDocument(id))}>
                  Volver a borrador
                </button>
              )}
              {esVigente && !enPreparacion && (
                <button type="button" className={boton} disabled={pending} onClick={nuevaVersion}>
                  Preparar versión nueva
                </button>
              )}
              {esProcedimiento && status === 'draft' && (
                <>
                  <button type="button" className={boton} disabled={pending} onClick={() => setForm('rename')}>Cambiar nombre</button>
                  <button type="button" className={boton} disabled={pending} onClick={descartar}>Descartar borrador</button>
                </>
              )}
              {esProcedimiento && esVigente && !enPreparacion && (
                <button type="button" className={boton} disabled={pending} onClick={() => setForm('retire')}>Retirar</button>
              )}
            </div>
          )}
        </div>

        {form && (form === 'rename' ? status === 'draft' : esVigente) && (
          <ProcedureForm
            mode={form}
            title={view.title}
            pending={pending}
            onCancel={() => setForm(null)}
            onSubmit={(v) => run(() => form === 'rename' ? renameOrgProcedure(id, v) : retireOrgProcedure(id, v), start, () => setForm(null))}
          />
        )}
        {view.retired && (
          <p className="font-sora text-[12.5px] text-ltt2">
            Procedimiento retirado el {fecha(view.retired.at)}. Motivo: {view.retired.reason}
          </p>
        )}
        {status === 'draft' && abiertos.length > 0 && (
          <p className="font-sora text-[12.5px] text-lttm">Guarda o cancela el apartado que estás editando para poder enviarlo.</p>
        )}
        {status === 'in_review' && (
          <p className="font-sora text-[12.5px] text-lttm flex items-start gap-1.5">
            <Info aria-hidden="true" size={13} className="shrink-0 mt-0.5" />
            {inApprovalCircuit ? (
              <span>En revisión no se edita. La aprobación se decide en <Link href="/aprobaciones" className="text-brand-cyan hover:underline">Aprobaciones</Link>.</span>
            ) : 'Sin solicitud de aprobación abierta: vuelve a borrador y envíalo de nuevo.'}
          </p>
        )}
        {esVigente && view.reviewDue && (
          <p className={`font-sora text-[12.5px] ${vencida ? 'text-re font-semibold' : 'text-lttm'}`}>
            {vencida ? 'Revisión vencida el' : 'Próxima revisión:'} {fecha(view.reviewDue)}
          </p>
        )}
        {esVigente && enPreparacion && (
          <p className="font-sora text-[12.5px] text-lttm">
            Hay una versión {enPreparacion.version} en preparación. <Link href={view.href} className="text-brand-cyan hover:underline">Ver la versión {enPreparacion.version}</Link>
          </p>
        )}
        {id === view.workingId && vigente && (
          <p className="font-sora text-[12.5px] text-lttm">
            La versión {vigente.version} sigue vigente hasta que se apruebe esta. <Link href={`${view.href}?version=${vigente.version}`} className="text-brand-cyan hover:underline">Ver la versión vigente</Link>
          </p>
        )}
        {doc.orgData && (
          <p className="font-sora text-[12.5px] text-lttm">
            {status === 'draft'
              ? `${datos} son los de ahora. Se fijan al enviar el documento a aprobación.`
              : `${datos} son los del ${fecha(doc.orgData.frozen_at)}, cuando se envió a aprobación.`}
          </p>
        )}
        {view.change && (
          <p role="status" className="font-sora text-[12.5px] text-or flex items-start gap-1.5">
            <AlertTriangle aria-hidden="true" size={13} className="shrink-0 mt-0.5" />
            <span>
              {view.change}{' '}
              {!canEdit ? null : status === 'in_review' ? 'Vuelve a borrador y envíalo de nuevo para recogerlo.'
                : enPreparacion ? 'La versión en preparación lo recoge.' : 'Prepara una versión nueva para recogerlo.'}
            </span>
          </p>
        )}
        {status === 'superseded' && (
          <p className="font-sora text-[12.5px] text-lttm">Esta versión ya no está vigente. Se conserva para consulta.</p>
        )}

        {status === 'draft' && (
          <div className="flex items-center gap-3">
            <div className="h-1.5 flex-1 rounded-full bg-ltb overflow-hidden">
              <div className={`h-full ${pct === 100 ? 'bg-gr' : pct >= 60 ? 'bg-or' : 'bg-re'}`} style={{ width: `${pct}%` }} />
            </div>
            <span className="font-sora text-[12px] text-lttm shrink-0">{pct}% de los apartados obligatorios</span>
          </div>
        )}
        {aviso}
      </div>

      {status === 'draft' && <DocumentGaps gaps={doc.gaps} />}

      <div className="flex flex-col gap-3">
        {doc.sections.map((s) => (
          <DocumentSection
            key={s.ref}
            section={s}
            readOnly={readOnly}
            optionalHint="Es un apartado opcional: si no aplica a la organización, déjalo vacío."
            onSave={(text) => saveOrgDocumentSection({ documentId: id, ref: s.ref, text })}
            onEditing={(ref, editing) => setAbiertos((a) => editing ? [...a, ref] : a.filter((r) => r !== ref))}
          />
        ))}
      </div>

      <DocumentRenders
        renders={renders}
        onGenerate={canEdit && status !== 'superseded' ? () => run(() => generateOrgDocumentPdf(id), startRender) : undefined}
        rendering={rendering}
        note="Al aprobarse una versión se genera su PDF, que queda como evidencia de su cláusula. También puedes generarlo aquí: cada PDF es inmutable, con su huella, y el último sustituye al anterior."
      />

      <section className="border border-ltb rounded-[12px] bg-ltcard p-5" aria-labelledby="versiones">
        <h2 id="versiones" className="font-sora text-[14px] font-semibold text-ltt flex items-center gap-1.5">
          <History aria-hidden="true" size={14} /> Versiones
        </h2>
        <ul className="mt-3 flex flex-col divide-y divide-ltb">
          {view.versions.map((v) => (
            <li key={v.id} className="py-2.5 flex items-center justify-between gap-4 font-sora text-[12.5px]">
              <span className="text-ltt2">
                <span className="text-ltt font-semibold">Versión {v.version}</span> · {v.id === view.currentId ? 'Vigente' : v.id === retirada ? 'Retirado' : DOCUMENT_STATUS_LABELS[v.status]}
                {v.approvedAt ? ` · aprobada el ${fecha(v.approvedAt)}` : ` · última edición el ${fecha(v.updatedAt)}`}
              </span>
              {v.id === id
                ? <span className="text-lttm shrink-0">La que estás viendo</span>
                : <Link href={`${view.href}?version=${v.version}`} aria-label={`Ver la versión ${v.version}`} className="text-brand-cyan hover:underline shrink-0">Ver</Link>}
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
