'use client'

import { useState } from 'react'
import Link from 'next/link'
import { AlertTriangle, Archive, ChevronDown, Plus, Search } from 'lucide-react'

import { StepProgress } from '@/components/inventory/StepProgress'
import { STEPS, type StageProgress } from '@/lib/evaluation-status/stages'

// ─── Types ───────────────────────────────────────────────────────────────────

export type AiSystemRow = {
  id: string
  name: string
  version: string
  domain: string
  status: string
  aiact_risk_level: string
  /** Ámbito del AI Act (B13a); null en sistemas sin clasificar con el motor. */
  aiact_scope: string | null
  /** Categoría GPAI: proveedor de modelo de IA de uso general (no es un nivel de riesgo). */
  is_gpai: boolean | null
  /** Responsable del sistema: el designado o, sin él, el texto del equipo. */
  owner: string | null
  /** Paso actual y lo que falta; null si no se ha podido calcular. */
  progress: StageProgress | null
  /** Uso suspendido (B25a, Art. 26.5). */
  use_suspended?: boolean
}

// ─── Config ──────────────────────────────────────────────────────────────────

const DOMAIN_LABELS: Record<string, { label: string; emoji: string }> = {
  finanzas:    { label: 'Finanzas y Banca',       emoji: '🏦' },
  seguros:     { label: 'Seguros',                 emoji: '🛡️' },
  credito:     { label: 'Crédito y Scoring',       emoji: '📊' },
  salud:       { label: 'Salud y Medicina',         emoji: '🏥' },
  rrhh:        { label: 'RRHH y Empleo',           emoji: '👥' },
  educacion:   { label: 'Educación',               emoji: '🎓' },
  seguridad:   { label: 'Seguridad Pública',       emoji: '🔒' },
  justicia:    { label: 'Justicia y Legal',        emoji: '⚖️' },
  migracion:   { label: 'Migración',               emoji: '🛂' },
  infra:       { label: 'Infraestructura Crítica', emoji: '⚡' },
  marketing:   { label: 'Marketing',              emoji: '📣' },
  operaciones: { label: 'Operaciones',             emoji: '⚙️' },
  atencion:    { label: 'Atención al Cliente',     emoji: '💬' },
  cumplimiento:{ label: 'Cumplimiento',            emoji: '📋' },
  otro:        { label: 'Otro',                    emoji: '◎'  },
}

const RISK_CONFIG: Record<string, { label: string; pill: string; dot: string }> = {
  prohibited: { label: 'Prohibido',       pill: 'bg-red-dim text-re border border-reb',   dot: 'bg-re' },
  high:       { label: 'Alto Riesgo',     pill: 'bg-red-dim text-re border border-reb',   dot: 'bg-re' },
  limited:    { label: 'Riesgo Limitado', pill: 'bg-ordim text-or border border-orb',     dot: 'bg-or' },
  minimal:    { label: 'Riesgo Mínimo',   pill: 'bg-grdim text-gr border border-grb',     dot: 'bg-gr' },
  pending:    { label: 'Pendiente',       pill: 'bg-ltbg text-lttm border border-ltb',    dot: 'bg-lttm' },
  out_of_scope:  { label: 'Fuera del ámbito',       pill: 'bg-ltbg text-ltt2 border border-ltb', dot: 'bg-ltt2' },
  not_ai_system: { label: 'No es un sistema de IA', pill: 'bg-ltbg text-ltt2 border border-ltb', dot: 'bg-ltt2' },
}

/** Clave de clasificación: el ámbito manda sobre el nivel (fuera del ámbito no tiene nivel). */
function clasificacion(sys: AiSystemRow): string {
  if (sys.aiact_scope === 'out_of_scope' || sys.aiact_scope === 'not_ai_system') return sys.aiact_scope
  return sys.aiact_risk_level
}

const STATUS_CONFIG: Record<string, { label: string; dot: string }> = {
  produccion: { label: 'Producción', dot: 'bg-gr' },
  desarrollo: { label: 'Desarrollo', dot: 'bg-brand-blue' },
  piloto:     { label: 'Piloto',     dot: 'bg-or' },
  deprecado:  { label: 'Deprecado',  dot: 'bg-lttm' },
  retirado:   { label: 'Retirado',   dot: 'bg-re' },
}

// ─── Row ─────────────────────────────────────────────────────────────────────

function SystemRow({ sys }: { sys: AiSystemRow }) {
  const domain = DOMAIN_LABELS[sys.domain] ?? { label: sys.domain, emoji: '◎' }
  const risk = RISK_CONFIG[clasificacion(sys)] ?? RISK_CONFIG.pending
  const status = STATUS_CONFIG[sys.status] ?? { label: sys.status, dot: 'bg-lttm' }

  const { progress } = sys

  return (
    <tr className="border-t border-ltb align-top hover:bg-ltbg transition-colors">
      <th scope="row" className="px-5 py-4 text-left font-normal">
        <div className="flex items-start gap-3">
          <span aria-hidden="true" className="w-9 h-9 rounded-[9px] flex items-center justify-center text-[18px] shrink-0 bg-ltbg border border-ltb">
            {domain.emoji}
          </span>
          <div className="min-w-0">
            <Link href={`/inventario/${sys.id}`} className="font-sora text-[13.5px] font-semibold text-ltt hover:text-brand-blue transition-colors">
              {sys.name}
            </Link>
            <div className="font-sora text-[12px] text-ltt2 mt-0.5">{domain.label}{sys.owner && ` · ${sys.owner}`}</div>
            <div className="font-plex text-[10.5px] text-lttm mt-0.5">v{sys.version}</div>
          </div>
        </div>
      </th>

      <td className="px-3 py-4">
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-plex text-[10.5px] font-medium ${risk.pill}`}>
          <span className={`w-[5px] h-[5px] rounded-full shrink-0 ${risk.dot}`} />
          {risk.label}
        </span>
        {sys.is_gpai && (
          <span title="Proveedor de modelo de IA de uso general"
            className="ml-1.5 inline-flex px-2 py-1 rounded-full font-plex text-[10.5px] font-medium bg-cyan-dim text-brand-cyan border border-cyan-border">
            GPAI
          </span>
        )}
      </td>

      <td className="px-3 py-4">
        {progress ? <StepProgress progress={progress} /> : <span className="font-sora text-[12.5px] text-lttm">—</span>}
      </td>

      <td className="px-3 py-4 font-sora text-[12.5px]">
        {progress?.next
          ? <Link href={progress.next.href} className="text-ltt underline decoration-ltb underline-offset-2 hover:text-brand-blue">{progress.next.action}</Link>
          : <span className="text-ltt2">{progress?.idle ?? 'No se ha podido calcular'}</span>}
        {progress?.alert && (
          <span className="flex items-start gap-1 mt-1 font-semibold text-re">
            <AlertTriangle aria-hidden="true" size={13} className="shrink-0 mt-px" /> {progress.alert}
          </span>
        )}
      </td>

      <td className="px-3 py-4">
        <span className="inline-flex items-center gap-1.5 font-sora text-[12.5px] text-ltt2">
          <span className={`w-[6px] h-[6px] rounded-full shrink-0 ${status.dot}`} />
          {status.label}
        </span>
        {sys.use_suspended && (
          <span title="Uso suspendido (AI Act, Art. 26.5)" className="block w-fit mt-1 px-1.5 py-0.5 rounded-[5px] font-plex text-[10px] bg-red-dim text-re border border-reb">
            Suspendido
          </span>
        )}
      </td>

      <td className="px-5 py-4 text-right">
        <Link
          href={`/inventario/${sys.id}`}
          aria-label={`Abrir: ${sys.name}`}
          className="inline-flex px-3.5 py-2 rounded-[8px] border border-brand-blue bg-ltcard text-brand-blue font-sora text-[12.5px] font-semibold hover:opacity-85 transition-opacity"
        >
          Abrir
        </Link>
      </td>
    </tr>
  )
}

// ─── Filter Select ────────────────────────────────────────────────────────────

function FilterSelect({
  value,
  onChange,
  placeholder,
  options,
}: {
  value: string
  onChange: (v: string) => void
  placeholder: string
  options: { value: string; label: string }[]
}) {
  return (
    <div className="relative">
      <select
        aria-label={placeholder}
        value={value}
        onChange={e => onChange(e.target.value)}
        className="appearance-none font-plex text-[11px] pl-2.5 pr-6 py-1 rounded-[7px] border border-ltb bg-ltbg text-lttm focus:outline-none focus:border-cyan-border cursor-pointer"
      >
        <option value="">{placeholder}</option>
        {options.map(o => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      <ChevronDown size={10} className="absolute right-1.5 top-1/2 -translate-y-1/2 text-lttm pointer-events-none" />
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

const RISK_OPTIONS = [
  { value: 'prohibited', label: 'Prohibido' },
  { value: 'high',       label: 'Alto Riesgo' },
  { value: 'limited',    label: 'Riesgo Limitado' },
  { value: 'minimal',    label: 'Riesgo Mínimo' },
  { value: 'pending',    label: 'Pendiente' },
  { value: 'out_of_scope',  label: 'Fuera del ámbito' },
  { value: 'not_ai_system', label: 'No es un sistema de IA' },
  { value: 'gpai',       label: 'Categoría GPAI' },
]

const STATUS_OPTIONS = [
  { value: 'produccion', label: 'Producción' },
  { value: 'desarrollo', label: 'Desarrollo' },
  { value: 'piloto',     label: 'Piloto' },
  { value: 'deprecado',  label: 'Deprecado' },
  { value: 'retirado',   label: 'Retirado' },
]

const STEP_OPTIONS = STEPS.map((s, i) => ({ value: s.key as string, label: `${i + 1}. ${s.label}` }))

export function SystemsTable({ list }: { list: AiSystemRow[] }) {
  const [search, setSearch] = useState('')
  const [riskFilter, setRiskFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [stepFilter, setStepFilter] = useState('')

  const filtered = list.filter(sys => {
    const matchesSearch = sys.name.toLowerCase().includes(search.trim().toLowerCase())
    const matchesRisk = riskFilter === ''
      || (riskFilter === 'gpai' ? Boolean(sys.is_gpai) : clasificacion(sys) === riskFilter)
    const matchesStatus = statusFilter === '' || sys.status === statusFilter
    const matchesStep = stepFilter === '' || sys.progress?.current === stepFilter
    return matchesSearch && matchesRisk && matchesStatus && matchesStep
  })

  return (
    <div className="bg-ltcard border border-ltb rounded-[12px] shadow-[0_1px_4px_#004aad08,0_2px_12px_#004aad06] overflow-hidden">

      {/* Table header bar */}
      <div className="bg-ltcard2 px-[18px] py-[11px] border-b border-ltb flex flex-wrap items-center gap-3">
        <h2 className="font-plex text-[11px] font-semibold text-ltt2 uppercase tracking-[0.8px] shrink-0">
          Todos los sistemas
        </h2>

        <div className="flex flex-wrap items-center gap-2 ml-auto">
          {/* Search */}
          <div className="relative">
            <Search size={11} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-lttm pointer-events-none" />
            <input
              type="search"
              aria-label="Buscar sistema"
              placeholder="Buscar sistema..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="font-plex text-[11px] pl-7 pr-3 py-1 rounded-[7px] border border-ltb bg-ltbg text-ltt placeholder:text-lttm focus:outline-none focus:border-cyan-border w-44 transition-colors"
            />
          </div>

          <FilterSelect
            value={stepFilter}
            onChange={setStepFilter}
            placeholder="Paso actual"
            options={STEP_OPTIONS}
          />

          {/* AI Act filter */}
          <FilterSelect
            value={riskFilter}
            onChange={setRiskFilter}
            placeholder="AI Act"
            options={RISK_OPTIONS}
          />

          {/* Status filter */}
          <FilterSelect
            value={statusFilter}
            onChange={setStatusFilter}
            placeholder="Estado"
            options={STATUS_OPTIONS}
          />

          {/* Results count */}
          {(search || riskFilter || statusFilter || stepFilter) && (
            <span role="status" className="font-plex text-[10.5px] text-lttm whitespace-nowrap">
              {filtered.length} resultado{filtered.length !== 1 ? 's' : ''}
            </span>
          )}
        </div>
      </div>

      {/* Rows */}
      {list.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
          <div className="w-16 h-16 rounded-[16px] bg-cyan-dim border border-cyan-border flex items-center justify-center mb-5">
            <Archive size={28} className="text-brand-cyan opacity-70" />
          </div>
          <h3 className="font-fraunces text-[20px] font-semibold text-ltt mb-2">Sin sistemas registrados</h3>
          <p className="font-sora text-[13.5px] text-lttm max-w-[360px] leading-relaxed mb-8">
            Todavía no has registrado ningún sistema de IA en el inventario.
            Empieza registrando tu primer sistema para comenzar a gestionar su cumplimiento normativo.
          </p>
          <Link
            href="/inventario/nuevo"
            className="flex items-center gap-2 px-5 py-2.5 rounded-[9px] font-sora font-semibold text-[13.5px] text-white bg-gradient-to-r from-brand-cyan to-brand-blue shadow-[0_2px_16px_#00adef35] hover:shadow-[0_4px_22px_#00adef50] hover:-translate-y-px transition-all"
          >
            <Plus size={16} strokeWidth={2.5} />
            Registrar primer sistema
          </Link>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-14 text-center">
          <p className="font-sora text-[13px] text-lttm">Ningún sistema coincide con la búsqueda.</p>
          <button
            onClick={() => { setSearch(''); setRiskFilter(''); setStatusFilter(''); setStepFilter('') }}
            className="mt-2 font-sora text-[12px] text-brand-cyan hover:underline"
          >
            Limpiar filtros
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] border-collapse">
            <thead>
              <tr className="bg-ltbg text-left font-plex text-[10px] uppercase tracking-[0.8px] text-ltt2">
                <th scope="col" className="px-5 py-2.5 w-[27%] font-medium">Sistema</th>
                <th scope="col" className="px-3 py-2.5 w-[14%] font-medium">Nivel de riesgo</th>
                <th scope="col" className="px-3 py-2.5 w-[18%] font-medium">Paso actual</th>
                <th scope="col" className="px-3 py-2.5 w-[22%] font-medium">Qué falta</th>
                <th scope="col" className="px-3 py-2.5 w-[10%] font-medium">Estado</th>
                <th scope="col" className="px-5 py-2.5 w-[9%] font-medium text-right">Acción</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(sys => (
                <SystemRow key={sys.id} sys={sys} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
