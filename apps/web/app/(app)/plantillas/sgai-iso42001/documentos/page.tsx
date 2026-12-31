import Link from 'next/link'
import { ArrowRight, FileText } from 'lucide-react'

import { DOCUMENT_STATUS_LABELS } from '@/lib/documents/templates'
import { listOrgDocuments, type OrgDocumentItem } from './actions'
import { NewProcedure } from './new-procedure'

export const dynamic = 'force-dynamic'

const fecha = (d: string) => new Date(d).toLocaleDateString('es-ES')

function estado(d: OrgDocumentItem): { label: string; cls: string } {
  if (d.current && d.working) return { label: `Vigente · versión ${d.working.version} en preparación`, cls: 'text-gr border-grb' }
  if (d.current) return { label: 'Vigente', cls: 'text-gr border-grb' }
  if (d.working) return { label: DOCUMENT_STATUS_LABELS[d.working.status] ?? d.working.status, cls: 'text-or border-orb' }
  return { label: 'Sin empezar', cls: 'text-lttm border-ltb' }
}

function Documento({ d, hoy, titulo: Titulo = 'h2' }: { d: OrgDocumentItem; hoy: string; titulo?: 'h2' | 'h3' }) {
  const e = estado(d)
  const vencida = d.reviewDue !== null && d.reviewDue < hoy
  return (
    <li className="border border-ltb rounded-[12px] bg-ltcard p-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div className="min-w-0">
        <div className="flex items-center gap-2.5 flex-wrap">
          <Titulo className="font-sora text-[16px] font-semibold text-ltt">{d.title}</Titulo>
          <span className={`rounded-full border px-2.5 py-0.5 font-sora text-[12px] ${e.cls}`}>{e.label}</span>
        </div>
        <p className="font-sora text-[12.5px] text-lttm mt-1">{d.legalRef}</p>
        {d.description && <p className="font-sora text-[13px] text-ltt2 mt-2 max-w-[680px]">{d.description}</p>}
        <dl className="flex flex-wrap gap-x-6 gap-y-1 mt-3 font-sora text-[12.5px]">
          <div className="flex gap-1.5">
            <dt className="text-lttm">Versión vigente:</dt>
            <dd className="text-ltt">
              {d.current ? `${d.current.version}${d.current.approvedAt ? `, aprobada el ${fecha(d.current.approvedAt)}` : ''}` : 'Ninguna'}
            </dd>
          </div>
          <div className="flex gap-1.5">
            <dt className="text-lttm">Próxima revisión:</dt>
            <dd className={vencida ? 'text-re font-semibold' : 'text-ltt'}>
              {d.reviewDue ? `${vencida ? 'vencida el ' : ''}${fecha(d.reviewDue)}` : 'Al aprobarlo'}
            </dd>
          </div>
        </dl>
      </div>
      <Link
        href={d.href}
        aria-label={`Abrir ${d.title}`}
        className="shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-[8px] border border-ltb font-sora text-[13px] text-ltt hover:bg-ltcard2"
      >
        Abrir <ArrowRight aria-hidden="true" size={14} />
      </Link>
    </li>
  )
}

/** ISO 42001 › Documentos (C-04, C-25): los documentos de la organización. */
export default async function OrgDocumentsPage() {
  const res = await listOrgDocuments()
  if ('error' in res) {
    return <div className="max-w-[1100px] w-full mx-auto py-10 font-sora text-[13px] text-re">{res.error}</div>
  }
  const hoy = new Date().toISOString().slice(0, 10)

  return (
    <div className="max-w-[1280px] w-full mx-auto flex flex-col gap-6 animate-fadein pb-16">
      <header>
        <p className="font-plex text-[11px] uppercase tracking-[1px] text-lttm flex items-center gap-1.5">
          <FileText aria-hidden="true" size={13} /> ISO 42001
        </p>
        <h1 className="font-sora font-bold text-[30px] leading-tight text-ltt mt-2">Documentos de la organización</h1>
        <p className="font-sora text-[14px] text-ltt2 mt-2 max-w-[760px]">
          Los documentos que exige el sistema de gestión y no pertenecen a un sistema de IA concreto. Se redactan por
          apartados, se aprueban y conservan sus versiones.
        </p>
      </header>

      <ul className="flex flex-col gap-3">
        {res.items.map((d) => <Documento key={d.key} d={d} hoy={hoy} />)}
        {res.items.length === 0 && (
          <li className="font-sora text-[13px] text-lttm">No hay plantillas de documentos de la organización activas.</li>
        )}
      </ul>

      <section aria-labelledby="procedimientos" className="flex flex-col gap-4">
        <div>
          <h2 id="procedimientos" className="font-sora font-bold text-[20px] text-ltt">Otros procedimientos</h2>
          <p className="font-sora text-[13px] text-ltt2 mt-1 max-w-[760px]">
            Los demás procedimientos del sistema de gestión (ISO/IEC 42001, §7.5), cada uno con su nombre. Si ya lo tienes
            escrito en un fichero, adjúntalo en <Link href="/evidencias" className="text-brand-cyan hover:underline">Evidencias</Link>.
          </p>
        </div>
        {res.canEdit && res.canCreate && <NewProcedure />}
        {res.procedures.length > 0 ? (
          <ul className="flex flex-col gap-3">
            {res.procedures.map((d) => <Documento key={d.href} d={d} hoy={hoy} titulo="h3" />)}
          </ul>
        ) : <p className="font-sora text-[13px] text-lttm">No hay ningún procedimiento.</p>}
        {res.retired.length > 0 && (
          <details className="font-sora text-[13px]">
            <summary className="cursor-pointer text-ltt2 w-fit">Retirados ({res.retired.length})</summary>
            <ul className="mt-2 flex flex-col divide-y divide-ltb border border-ltb rounded-[12px] bg-ltcard px-5">
              {res.retired.map((r) => (
                <li key={r.href} className="py-3 flex items-center justify-between gap-4">
                  <span className="text-ltt2 min-w-0"><span className="text-ltt font-semibold">{r.title}</span> · retirado el {fecha(r.retiredAt)}. {r.reason}</span>
                  <Link href={r.href} aria-label={`Ver ${r.title}`} className="text-brand-cyan hover:underline shrink-0">Ver</Link>
                </li>
              ))}
            </ul>
          </details>
        )}
      </section>
    </div>
  )
}
