import { OrgDocumentScreen } from '../org-document-screen'

export const dynamic = 'force-dynamic'

/** Un procedimiento propio de la organización (C-25). */
export default function OrgProcedurePage({ params, searchParams }: {
  params: { key: string; series: string }
  searchParams?: { version?: string }
}) {
  return <OrgDocumentScreen documentKey={params.key} seriesId={params.series} version={searchParams?.version} />
}
