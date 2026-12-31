import { OrgDocumentScreen } from './org-document-screen'

export const dynamic = 'force-dynamic'

export default function OrgDocumentPage({ params, searchParams }: {
  params: { key: string }
  searchParams?: { version?: string }
}) {
  return <OrgDocumentScreen documentKey={params.key} seriesId={null} version={searchParams?.version} />
}
