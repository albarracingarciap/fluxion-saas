'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'

import { startDocument } from './actions'

/** Crea el borrador del documento y lo abre. */
export function StartDocumentButton({ aiSystemId, templateKey, label, voluntary = false }: {
  aiSystemId: string
  templateKey: string
  label: string
  voluntary?: boolean
}) {
  const router = useRouter()
  const [pending, start] = useTransition()
  const [error, setError] = useState<string | null>(null)

  function handleStart() {
    setError(null)
    start(async () => {
      const res = await startDocument(aiSystemId, templateKey, { voluntary })
      if ('error' in res) setError(res.error)
      else router.refresh()
    })
  }

  return (
    <div className="shrink-0">
      <button
        type="button"
        onClick={handleStart}
        disabled={pending}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-[8px] bg-gradient-to-br from-[#00adef] to-[#33c3f5] text-white font-sora text-[12.5px] font-medium disabled:opacity-60"
      >
        {pending && <Loader2 size={14} className="animate-spin" />} {label}
      </button>
      {error && <p role="alert" className="mt-2 font-sora text-[12.5px] text-re">{error}</p>}
    </div>
  )
}
