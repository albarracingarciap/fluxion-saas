'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, Plus } from 'lucide-react'

import { PROCEDURE_NAME_MAX } from '@/lib/documents/org-procedures'
import { startOrgProcedure } from './actions'

/** Crear un procedimiento propio con su nombre (C-25). */
export function NewProcedure() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, start] = useTransition()

  function crear(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    start(async () => {
      const res = await startOrgProcedure(name)
      if ('error' in res) setError(res.error)
      else router.push(res.href)
    })
  }

  return (
    <form onSubmit={crear} className="flex flex-col gap-2">
      <label htmlFor="nuevo-procedimiento" className="font-sora text-[12.5px] text-ltt2">Nombre del procedimiento nuevo</label>
      <div className="flex gap-2 flex-wrap">
        <input
          id="nuevo-procedimiento"
          value={name}
          maxLength={PROCEDURE_NAME_MAX}
          onChange={(e) => setName(e.target.value)}
          className="flex-1 min-w-[240px] max-w-[460px] rounded-[8px] border border-ltb bg-ltcard px-3 py-2 font-sora text-[13px] text-ltt"
        />
        <button
          type="submit"
          disabled={pending || !name.trim()}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[8px] border border-ltb font-sora text-[12.5px] text-ltt hover:bg-ltcard2 disabled:opacity-50"
        >
          {pending ? <Loader2 aria-hidden="true" size={13} className="animate-spin" /> : <Plus aria-hidden="true" size={13} />} Crear procedimiento
        </button>
      </div>
      {error && <p role="alert" className="font-sora text-[12.5px] text-re">{error}</p>}
    </form>
  )
}
