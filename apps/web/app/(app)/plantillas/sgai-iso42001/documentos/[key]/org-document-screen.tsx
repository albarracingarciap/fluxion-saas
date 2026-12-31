import { notFound } from 'next/navigation'

import { listDocumentRenders } from '@/app/(app)/inventario/[id]/expediente/[key]/actions'
import { liveApprovalRequest } from '@/lib/approvals/open'
import { getOrgDocument } from '../actions'
import { OrgDocumentClient } from './org-document-client'

export async function OrgDocumentScreen({ documentKey, seriesId, version }: {
  documentKey: string
  seriesId: string | null
  version?: string
}) {
  const view = await getOrgDocument(documentKey, Number(version) || undefined, seriesId)
  if (!view) notFound()
  if ('error' in view) {
    return <div className="max-w-[1100px] w-full mx-auto py-10 font-sora text-[13px] text-re">{view.error}</div>
  }

  const [renders, solicitud] = view.doc
    ? await Promise.all([
        listDocumentRenders(view.doc.document.id),
        view.doc.document.status === 'in_review' ? liveApprovalRequest('document', view.doc.document.id) : null,
      ])
    : [[], null]

  return <OrgDocumentClient key={view.doc?.document.id ?? 'nuevo'} view={view} renders={renders} inApprovalCircuit={solicitud !== null} />
}
