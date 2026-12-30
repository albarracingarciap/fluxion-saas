import { notFound } from 'next/navigation'

import { listDocumentRenders } from '@/app/(app)/inventario/[id]/expediente/[key]/actions'
import { liveApprovalRequest } from '@/lib/approvals/open'
import { getOrgDocument } from '../actions'
import { OrgDocumentClient } from './org-document-client'

export const dynamic = 'force-dynamic'

export default async function OrgDocumentPage({ params, searchParams }: {
  params: { key: string }
  searchParams?: { version?: string }
}) {
  const view = await getOrgDocument(params.key, Number(searchParams?.version) || undefined)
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
