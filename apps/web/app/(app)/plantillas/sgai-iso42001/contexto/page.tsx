import { getContextView } from './actions'
import { ContextClient } from './context-client'

export const dynamic = 'force-dynamic'

/** ISO 42001 › Contexto (C-06; §4.1 y §4.2). `?tab=partes` abre las partes interesadas. */
export default async function ContextPage({ searchParams }: { searchParams: { tab?: string } }) {
  const view = await getContextView()
  if ('error' in view) {
    return <div className="max-w-[1100px] w-full mx-auto py-10 font-sora text-[13px] text-re">{view.error}</div>
  }
  const tab = searchParams.tab === 'partes' ? 'partes' : 'cuestiones'
  return <ContextClient key={tab} view={view} tab={tab} />
}
