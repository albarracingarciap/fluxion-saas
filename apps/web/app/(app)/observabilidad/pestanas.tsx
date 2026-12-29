import Link from 'next/link'

const PESTANAS = [
  { key: 'consumo', label: 'Consumo', href: '/observabilidad' },
  { key: 'presupuestos', label: 'Presupuestos', href: '/observabilidad/presupuestos' },
  { key: 'tarifas', label: 'Tarifas de modelos', href: '/observabilidad/tarifas' },
] as const

/** Uso y coste: cuánto se gasta, hasta cuánto y a qué precio. */
export function UsoYCostePestanas({ activa }: { activa: (typeof PESTANAS)[number]['key'] }) {
  return (
    <nav aria-label="Uso y coste" className="w-full flex gap-1 border-b border-ltb">
      {PESTANAS.map((p) => (
        <Link
          key={p.key}
          href={p.href}
          aria-current={p.key === activa ? 'page' : undefined}
          className={`px-3.5 py-2 font-sora text-[13px] border-b-2 -mb-px transition-colors ${
            p.key === activa ? 'border-brand-cyan text-ltt font-medium' : 'border-transparent text-lttm hover:text-ltt'
          }`}
        >
          {p.label}
        </Link>
      ))}
    </nav>
  )
}
