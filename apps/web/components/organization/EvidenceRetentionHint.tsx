'use client'

import { useEffect, useState } from 'react'

import { countHighRiskProviderSystems } from '@/app/(app)/organizacion/actions'
import { evidenceRetentionWarning } from '@/lib/organization/retention'

/** Recomendación del plazo de las evidencias y aviso si se queda corto (C-48). */
export function EvidenceRetentionHint({ months }: { months: number }) {
  const [systems, setSystems] = useState(0)
  useEffect(() => {
    let vivo = true
    countHighRiskProviderSystems().then((n) => { if (vivo) setSystems(n) }).catch(() => {})
    return () => { vivo = false }
  }, [])
  const aviso = evidenceRetentionWarning(months, systems)
  return (
    <div className="font-sora text-[11.5px] mt-1.5 leading-relaxed">
      <p className="text-lttm">10 años para la documentación del proveedor de sistemas de alto riesgo (AI Act, Art. 18).</p>
      {aviso && <p role="status" className="text-or mt-1">{aviso}</p>}
    </div>
  )
}
