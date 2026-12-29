'use client'

import { Fragment, useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { ChevronRight } from 'lucide-react'
import { createFluxionClient } from '@/lib/supabase/client'
import { resolveLocation } from '@/lib/navigation/areas'

/** Nombre del sistema para la ruta. Se relee al navegar, por si ha cambiado. */
function useSystemName(systemId: string | null, pathname: string | null): string | null {
  const [found, setFound] = useState<{ id: string; name: string } | null>(null)

  useEffect(() => {
    if (!systemId) return
    let vigente = true
    void (async () => {
      const { data } = await createFluxionClient().from('ai_systems').select('name').eq('id', systemId).maybeSingle()
      if (vigente && data?.name) setFound({ id: systemId, name: data.name as string })
    })()
    return () => { vigente = false }
  }, [systemId, pathname])

  return found && found.id === systemId ? found.name : null
}

/** «Dónde estoy»: área › pantalla › detalle, con enlaces para volver. */
export function LocationPath() {
  const pathname = usePathname()
  const tab = useSearchParams().get('tab')
  const { systemId } = resolveLocation(pathname, tab)
  const systemName = useSystemName(systemId, pathname)
  const { trail } = resolveLocation(pathname, tab, systemName)

  return (
    <nav aria-label="Ubicación" className="min-w-0">
      <ol className="flex items-center gap-1.5 min-w-0 font-sora text-[14px]">
        {trail.map((crumb, i) => (
          <Fragment key={`${i}-${crumb.label}`}>
            {i > 0 && <li aria-hidden="true" className="shrink-0"><ChevronRight size={13} className="text-dktm" /></li>}
            <li className={crumb.href ? 'truncate max-w-[260px]' : 'truncate'} title={crumb.label}>
              {crumb.href
                ? <Link href={crumb.href} className="text-dkt2 hover:text-dkt hover:underline">{crumb.label}</Link>
                : <span aria-current="page" className="text-dkt font-semibold">{crumb.label}</span>}
            </li>
          </Fragment>
        ))}
      </ol>
    </nav>
  )
}
