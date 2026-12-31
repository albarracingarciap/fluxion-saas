'use client'

import { useState, useTransition, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { AlertCircle, AlertTriangle, ArrowRight, CheckCircle2, Compass, Loader2, Plus } from 'lucide-react'

import {
  categoriesOf, CONTEXT_HREF, contextFacts, contextPending, ISSUE_CATEGORIES, isOverdue, issueSuggestions, KIND_LABEL, PARTIES_HREF,
  PARTY_TYPES, partySuggestions, REQUIREMENT_SOURCES, type ClimateInput, type ContextIssue, type InterestedParty, type IssueInput,
  type Kind, type PartyInput, type PartyRequirement, type PartyType, type RequirementInput, type RequirementSource, type IssueCategory,
} from '@/lib/iso/context'
import { clauseHref } from '@/lib/iso/journey'

import {
  confirmContextReview, saveClimateAssessment, saveContextIssue, saveInterestedParty, savePartyRequirement, setContextClosed,
  type ContextEntity, type ContextView,
} from './actions'

type Resultado = { ok: true } | { error: string }

const card = 'bg-ltcard border border-ltb rounded-[12px]'
const etiqueta = 'font-sora text-[12px] font-medium text-ltt2'
const inputCls =
  'mt-1 w-full px-3 py-2 rounded-[8px] border border-ltb bg-ltcard font-sora text-[13px] text-ltt outline-none focus:border-brand-cyan disabled:opacity-60'
const boton = 'px-3 py-1.5 rounded-[8px] border border-ltb font-sora text-[12.5px] text-ltt hover:bg-ltcard2 disabled:opacity-50 inline-flex items-center gap-1.5'
const principal = 'px-4 py-2 rounded-[8px] bg-brand-blue text-white font-sora text-[12.5px] font-medium hover:opacity-90 disabled:opacity-50 inline-flex items-center gap-1.5'
const chip = 'rounded-full border px-2.5 py-0.5 font-sora text-[11.5px]'

const dia = (iso: string) => iso.slice(0, 10).split('-').reverse().join('/')

/** Una acción del servidor con su espera y su error; al terminar bien, refresca y cierra. */
function useAccion() {
  const router = useRouter()
  const [pending, start] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const run = (fn: () => Promise<Resultado>, despues?: () => void) => {
    setError(null)
    start(async () => {
      const res = await fn()
      if ('error' in res) return setError(res.error)
      despues?.()
      router.refresh()
    })
  }
  return { pending, error, run }
}

const Fallo = ({ texto }: { texto: string | null }) => texto === null ? null
  : <p role="alert" className="font-sora text-[12.5px] text-re flex items-center gap-1.5"><AlertCircle aria-hidden="true" size={13} className="shrink-0" /> {texto}</p>

function Campo({ label, children, ancho = false }: { label: string; children: ReactNode; ancho?: boolean }) {
  return <label className={`block ${ancho ? 'md:col-span-2' : ''}`}><span className={etiqueta}>{label}</span>{children}</label>
}

function Botones({ pending, onCancel, texto = 'Guardar' }: { pending: boolean; onCancel: () => void; texto?: string }) {
  return (
    <div className="flex gap-2">
      <button type="submit" disabled={pending} className={principal}>{pending && <Loader2 aria-hidden="true" size={13} className="animate-spin" />} {texto}</button>
      <button type="button" onClick={onCancel} disabled={pending} className={boton}>Cancelar</button>
    </div>
  )
}

function Opciones<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: ReadonlyArray<readonly [T, string]> }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value as T)} className={inputCls}>
      {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
    </select>
  )
}

const TIPOS: ReadonlyArray<readonly [Kind, string]> = [['external', KIND_LABEL.external], ['internal', KIND_LABEL.internal]]

/** ISO 42001 › Contexto: cuestiones externas e internas, cambio climático y partes interesadas. */
export function ContextClient({ view, tab }: { view: ContextView; tab: 'cuestiones' | 'partes' }) {
  const facts = contextFacts(view.registry, view.today)
  const falta = contextPending(facts)[tab === 'partes' ? 'parties' : 'issues']
  const clausula = tab === 'partes' ? 'ISO42001-4.2' : 'ISO42001-4.1'

  return (
    <div className="max-w-[1280px] w-full mx-auto flex flex-col gap-6 animate-fadein pb-16">
      <header>
        <p className="font-plex text-[11px] uppercase tracking-[1px] text-lttm flex items-center gap-1.5"><Compass aria-hidden="true" size={13} /> ISO 42001</p>
        <h1 className="font-sora font-bold text-[30px] leading-tight text-ltt mt-2">Contexto de la organización</h1>
        <p className="font-sora text-[14px] text-ltt2 mt-2 max-w-[760px]">
          En qué entorno trabaja la organización, quién tiene interés en cómo usa la IA y qué espera de ella. La revisión por la
          dirección recoge los cambios desde la anterior.
        </p>
        {!view.canEdit && (
          <p className="font-sora text-[13px] text-ltt2 mt-2">Puedes consultarlo. Lo editan el Administrador, el Responsable del SGAI, el CAIO y el Analista de cumplimiento.</p>
        )}
      </header>

      <nav aria-label="Contexto" className="flex gap-5 border-b border-ltb">
        {([['cuestiones', 'Cuestiones', CONTEXT_HREF], ['partes', 'Partes interesadas', PARTIES_HREF]] as const).map(([k, l, href]) => (
          <Link key={k} href={href} aria-current={tab === k ? 'page' : undefined}
            className={`pb-2.5 -mb-px border-b-2 font-sora text-[13.5px] ${tab === k ? 'border-brand-blue text-ltt font-semibold' : 'border-transparent text-ltt2 hover:text-ltt'}`}>
            {l}
          </Link>
        ))}
      </nav>

      <div className={`rounded-[10px] border px-4 py-3 flex flex-wrap items-center justify-between gap-3 ${falta.length > 0 ? 'border-ltb bg-ltcard2' : 'border-grb bg-grdim'}`}>
        <p className="font-sora text-[13px] text-ltt flex items-start gap-2">
          {falta.length > 0
            ? <><AlertCircle aria-hidden="true" size={15} className="text-lttm shrink-0 mt-0.5" /> <span>Para proponer la cláusula {tab === 'partes' ? '§4.2' : '§4.1'} como resuelta falta: {falta.join('; ')}.</span></>
            : <><CheckCircle2 aria-hidden="true" size={15} className="text-gr shrink-0 mt-0.5" /> <span>Hay datos suficientes para dar por resuelta la cláusula {tab === 'partes' ? '§4.2' : '§4.1'}. Lo decide una persona.</span></>}
        </p>
        <Link href={clauseHref('alcance', clausula)} className="font-sora text-[13px] text-brand-blue hover:underline inline-flex items-center gap-1">
          Abrir la cláusula <ArrowRight aria-hidden="true" size={13} />
        </Link>
      </div>

      {tab === 'partes' ? <Partes view={view} /> : <><Clima view={view} /><Cuestiones view={view} /></>}
    </div>
  )
}

// ── Piezas comunes ──────────────────────────────────────────────────────────

/** Cerrar con motivo, o reabrir lo cerrado. */
function Cierre({ entity, id, nombre, closed, que = '' }: { entity: ContextEntity; id: string; nombre: string; closed: boolean; que?: string }) {
  const { pending, error, run } = useAccion()
  const [abierto, setAbierto] = useState(false)
  const [motivo, setMotivo] = useState('')
  if (closed) {
    return (
      <>
        <button type="button" disabled={pending} aria-label={`Reabrir${que}: ${nombre}`} onClick={() => run(() => setContextClosed(entity, id, null))} className={boton}>Reabrir{que}</button>
        <Fallo texto={error} />
      </>
    )
  }
  if (!abierto) return <button type="button" aria-label={`Cerrar${que}: ${nombre}`} onClick={() => setAbierto(true)} className={boton}>Cerrar{que}</button>
  return (
    <form className="basis-full flex flex-col gap-2" onSubmit={(e) => { e.preventDefault(); run(() => setContextClosed(entity, id, motivo), () => setAbierto(false)) }}>
      <Campo label="Por qué se cierra">
        <input autoFocus value={motivo} onChange={(e) => setMotivo(e.target.value)} className={inputCls} />
      </Campo>
      <p className="font-sora text-[12px] text-ltt2">Se conserva con su fecha y su motivo, y aparece en la próxima revisión por la dirección.</p>
      <Fallo texto={error} />
      <Botones pending={pending} onCancel={() => setAbierto(false)} texto="Cerrar" />
    </form>
  )
}

function Revision({ id, reviewDate, today, canEdit, nombre }: { id: string | 'climate'; reviewDate: string; today: string; canEdit: boolean; nombre: string }) {
  const { pending, error, run } = useAccion()
  const vencida = isOverdue(reviewDate, today)
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <span className={`font-sora text-[12.5px] ${vencida ? 'text-re font-semibold' : 'text-ltt2'}`}>
        {vencida ? `Revisión vencida el ${dia(reviewDate)}` : `Próxima revisión: ${dia(reviewDate)}`}
      </span>
      {canEdit && vencida && (
        <button type="button" disabled={pending} aria-label={`Revisada sin cambios: ${nombre}`} onClick={() => run(() => confirmContextReview(id))} className={boton}>
          {pending && <Loader2 aria-hidden="true" size={13} className="animate-spin" />} Revisada sin cambios
        </button>
      )}
      <Fallo texto={error} />
    </div>
  )
}

function Cerradas({ total, children }: { total: number; children: ReactNode }) {
  if (total === 0) return null
  return (
    <details className={`${card} px-5 py-3`}>
      <summary className="font-sora text-[13px] text-ltt cursor-pointer">Cerradas ({total})</summary>
      <div className="mt-3 flex flex-col gap-3">{children}</div>
    </details>
  )
}

function Sugerencias({ titulos, onPick, donde }: { titulos: string[]; onPick: (i: number) => void; donde: string }) {
  if (titulos.length === 0) return null
  return (
    <section aria-label="Sugerencias" className={`${card} p-5`}>
      <h3 className="font-sora text-[14px] font-semibold text-ltt">Sugerencias</h3>
      <p className="font-sora text-[12.5px] text-ltt2 mt-0.5">
        {donde} según el <Link href="/organizacion?tab=perfil-regulatorio" className="text-brand-blue hover:underline">perfil regulatorio</Link>.
        Elige una para revisarla y adaptarla: no se guarda nada hasta que lo hagas tú.
      </p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {titulos.map((t, i) => (
          <li key={t}><button type="button" onClick={() => onPick(i)} className={boton}><Plus aria-hidden="true" size={13} /> {t}</button></li>
        ))}
      </ul>
    </section>
  )
}

// ── Cambio climático ────────────────────────────────────────────────────────

function Clima({ view: { registry: { climate }, canEdit, today, defaultReview } }: { view: ContextView }) {
  const { pending, error, run } = useAccion()
  const [editar, setEditar] = useState(false)
  const [v, setV] = useState<{ relevant: boolean | null; justification: string; reviewDate: string }>({ relevant: null, justification: '', reviewDate: '' })
  const abrir = () => {
    setV({ relevant: climate?.relevant ?? null, justification: climate?.justification ?? '', reviewDate: climate?.reviewDate ?? defaultReview })
    setEditar(true)
  }

  return (
    <section aria-labelledby="clima" className={`${card} p-5 flex flex-col gap-3`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="clima" className="font-sora text-[16px] font-semibold text-ltt flex items-center gap-2.5">
            Cambio climático
            <span className={`${chip} font-normal ${climate ? 'border-grb text-gr' : 'border-orb text-or'}`}>
              {climate ? (climate.relevant ? 'Pertinente' : 'No pertinente') : 'Sin valorar'}
            </span>
          </h2>
          <p className="font-sora text-[12.5px] text-ltt2 mt-1">La norma pide decidir si es una cuestión pertinente para la organización. Las dos respuestas valen, con su motivo.</p>
        </div>
        {canEdit && !editar && <button type="button" onClick={abrir} className={boton}>{climate ? 'Editar valoración' : 'Valorar'}</button>}
      </div>
      {editar ? (
        <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); run(() => saveClimateAssessment(v as ClimateInput), () => setEditar(false)) }}>
          <fieldset className="flex flex-wrap gap-5">
            <legend className={`${etiqueta} mb-1`}>¿Es pertinente?</legend>
            {([[true, 'Sí, es pertinente'], [false, 'No es pertinente']] as const).map(([valor, l]) => (
              <label key={l} className="flex items-center gap-2 font-sora text-[13px] text-ltt">
                <input type="radio" name="clima" checked={v.relevant === valor} onChange={() => setV({ ...v, relevant: valor })} /> {l}
              </label>
            ))}
          </fieldset>
          <Campo label="Justificación">
            <textarea rows={3} value={v.justification} onChange={(e) => setV({ ...v, justification: e.target.value })} className={inputCls} />
          </Campo>
          <div className="md:w-1/3"><Campo label="Próxima revisión">
            <input type="date" value={v.reviewDate} onChange={(e) => setV({ ...v, reviewDate: e.target.value })} className={inputCls} />
          </Campo></div>
          <Fallo texto={error} />
          <Botones pending={pending} onCancel={() => setEditar(false)} />
        </form>
      ) : climate && (
        <>
          <p className="font-sora text-[13px] text-ltt whitespace-pre-line">{climate.justification}</p>
          <Revision id="climate" nombre="cambio climático" reviewDate={climate.reviewDate} today={today} canEdit={canEdit} />
        </>
      )}
    </section>
  )
}

// ── Cuestiones ──────────────────────────────────────────────────────────────

function FormCuestion({ id, inicial, members, onDone }: { id: string | null; inicial: IssueInput; members: ContextView['members']; onDone: () => void }) {
  const { pending, error, run } = useAccion()
  const [v, setV] = useState(inicial)
  const pon = (x: Partial<IssueInput>) => setV({ ...v, ...x })
  return (
    <form className="grid grid-cols-1 md:grid-cols-2 gap-3" onSubmit={(e) => { e.preventDefault(); run(() => saveContextIssue(id, v), onDone) }}>
      <Campo label="Tipo">
        <Opciones value={v.kind} options={TIPOS}
          onChange={(kind) => pon({ kind, category: categoriesOf(kind).includes(v.category) ? v.category : categoriesOf(kind)[0]! })} />
      </Campo>
      <Campo label="Categoría">
        <Opciones<IssueCategory> value={v.category} onChange={(category) => pon({ category })} options={categoriesOf(v.kind).map((c) => [c, ISSUE_CATEGORIES[c].label] as const)} />
      </Campo>
      <Campo label="Cuestión" ancho><input autoFocus value={v.title} onChange={(e) => pon({ title: e.target.value })} className={inputCls} /></Campo>
      <Campo label="Descripción (opcional)" ancho><textarea rows={2} value={v.description} onChange={(e) => pon({ description: e.target.value })} className={inputCls} /></Campo>
      <Campo label="Cómo afecta al sistema de gestión" ancho><textarea rows={2} value={v.effect} onChange={(e) => pon({ effect: e.target.value })} className={inputCls} /></Campo>
      <Campo label="Responsable (opcional)">
        <Opciones value={v.ownerProfileId ?? ''} onChange={(o) => pon({ ownerProfileId: o || null })}
          options={[['', 'Sin responsable'], ...members.filter((m) => m.active || m.id === v.ownerProfileId).map((m) => [m.id, m.name] as const)]} />
      </Campo>
      <Campo label="Próxima revisión"><input type="date" value={v.reviewDate} onChange={(e) => pon({ reviewDate: e.target.value })} className={inputCls} /></Campo>
      <div className="md:col-span-2 flex flex-col gap-3"><Fallo texto={error} /><Botones pending={pending} onCancel={onDone} /></div>
    </form>
  )
}

function Cuestion({ i, view: { canEdit, members, today } }: { i: ContextIssue; view: ContextView }) {
  const [editar, setEditar] = useState(false)
  const cerrada = i.closedAt !== null
  if (editar) return <li className={`${card} p-5`}><FormCuestion id={i.id} inicial={i} members={members} onDone={() => setEditar(false)} /></li>
  return (
    <li className={`${card} p-5 flex flex-col gap-2`}>
      <div className="flex flex-wrap items-center gap-2">
        <h4 className="font-sora text-[14px] font-semibold text-ltt">{i.title}</h4>
        <span className={`${chip} border-ltb text-ltt2`}>{cerrada && `${KIND_LABEL[i.kind]} · `}{ISSUE_CATEGORIES[i.category].label}</span>
      </div>
      {i.description && <p className="font-sora text-[13px] text-ltt2 whitespace-pre-line">{i.description}</p>}
      <p className="font-sora text-[13px] text-ltt whitespace-pre-line"><span className="text-ltt2">Efecto: </span>{i.effect}</p>
      <p className="font-sora text-[12.5px] text-ltt2">{i.ownerProfileId ? `Responsable: ${members.find((m) => m.id === i.ownerProfileId)?.name ?? 'Usuario'}` : 'Sin responsable'}</p>
      {cerrada
        ? <p className="font-sora text-[12.5px] text-ltt2">Cerrada el {dia(i.closedAt!)}: {i.closedReason}</p>
        : <Revision id={i.id} nombre={i.title} reviewDate={i.reviewDate} today={today} canEdit={canEdit} />}
      {canEdit && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {!cerrada && <button type="button" aria-label={`Editar ${i.title}`} onClick={() => setEditar(true)} className={boton}>Editar</button>}
          <Cierre entity="issue" id={i.id} nombre={i.title} closed={cerrada} />
        </div>
      )}
    </li>
  )
}

function Cuestiones({ view }: { view: ContextView }) {
  const { registry: { issues }, canEdit, profile, members, defaultReview } = view
  const [nueva, setNueva] = useState<IssueInput | null>(null)
  const sugeridas = issueSuggestions(profile, issues.map((i) => i.title))
  const vigentes = issues.filter((i) => i.closedAt === null)
  const cerradas = issues.filter((i) => i.closedAt !== null)
  const empezar = (x: Partial<IssueInput> = {}) =>
    setNueva({ kind: 'external', category: 'legal', title: '', description: '', effect: '', ownerProfileId: null, reviewDate: defaultReview, ...x })

  return (
    <section aria-labelledby="cuestiones" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="cuestiones" className="font-sora text-[17px] font-semibold text-ltt">Cuestiones externas e internas</h2>
        {canEdit && !nueva && <button type="button" onClick={() => empezar()} className={principal}><Plus aria-hidden="true" size={14} /> Añadir cuestión</button>}
      </div>
      {nueva && <div className={`${card} p-5`}><FormCuestion id={null} inicial={nueva} members={members} onDone={() => setNueva(null)} /></div>}
      {canEdit && !nueva && <Sugerencias titulos={sugeridas.map((s) => s.title)} onPick={(i) => empezar(sugeridas[i])} donde="Cuestiones habituales" />}
      {(['external', 'internal'] as const).map((kind) => {
        const l = vigentes.filter((i) => i.kind === kind)
        return (
          <div key={kind}>
            <h3 className="font-sora text-[14px] font-semibold text-ltt mb-2">{kind === 'external' ? 'Externas' : 'Internas'} ({l.length})</h3>
            {l.length === 0
              ? <p className="font-sora text-[13px] text-ltt2">Aún no hay ninguna.</p>
              : <ul className="grid grid-cols-1 xl:grid-cols-2 gap-3 items-start">{l.map((i) => <Cuestion key={i.id} i={i} view={view} />)}</ul>}
          </div>
        )
      })}
      <Cerradas total={cerradas.length}><ul className="flex flex-col gap-3">{cerradas.map((i) => <Cuestion key={i.id} i={i} view={view} />)}</ul></Cerradas>
    </section>
  )
}

// ── Partes interesadas ──────────────────────────────────────────────────────

const TIPOS_PARTE = Object.entries(PARTY_TYPES) as Array<[PartyType, string]>
const ORIGENES = Object.entries(REQUIREMENT_SOURCES) as Array<[RequirementSource, string]>
type Primero = Pick<RequirementInput, 'requirement' | 'source'>

function FormParte({ id, inicial, primero, onDone }: { id: string | null; inicial: PartyInput; primero: Primero; onDone: () => void }) {
  const { pending, error, run } = useAccion()
  const [v, setV] = useState(inicial)
  const [q, setQ] = useState(primero)
  const pon = (x: Partial<PartyInput>) => setV({ ...v, ...x })
  return (
    <form className="grid grid-cols-1 md:grid-cols-2 gap-3" onSubmit={(e) => { e.preventDefault(); run(() => saveInterestedParty(id, v, id ? null : q), onDone) }}>
      <Campo label="Nombre" ancho><input autoFocus value={v.name} onChange={(e) => pon({ name: e.target.value })} className={inputCls} /></Campo>
      <Campo label="Externa o interna"><Opciones value={v.kind} options={TIPOS} onChange={(kind) => pon({ kind })} /></Campo>
      <Campo label="Tipo"><Opciones value={v.type} options={TIPOS_PARTE} onChange={(type) => pon({ type })} /></Campo>
      <Campo label="Notas (opcional)" ancho><textarea rows={2} value={v.notes} onChange={(e) => pon({ notes: e.target.value })} className={inputCls} /></Campo>
      {!id && (
        <>
          <Campo label="Primer requisito (opcional)"><textarea rows={2} value={q.requirement} onChange={(e) => setQ({ ...q, requirement: e.target.value })} className={inputCls} /></Campo>
          <Campo label="Origen del requisito"><Opciones value={q.source} options={ORIGENES} onChange={(source) => setQ({ ...q, source })} /></Campo>
        </>
      )}
      <div className="md:col-span-2 flex flex-col gap-3"><Fallo texto={error} /><Botones pending={pending} onCancel={onDone} /></div>
    </form>
  )
}

function FormRequisito({ id, partyId, inicial, onDone }: { id: string | null; partyId: string; inicial: RequirementInput; onDone: () => void }) {
  const { pending, error, run } = useAccion()
  const [v, setV] = useState(inicial)
  const pon = (x: Partial<RequirementInput>) => setV({ ...v, ...x })
  const decision = v.addressed === null ? 'pendiente' : v.addressed ? 'si' : 'no'
  return (
    <form className="grid grid-cols-1 md:grid-cols-2 gap-3 rounded-[10px] bg-ltcard2 p-4" onSubmit={(e) => { e.preventDefault(); run(() => savePartyRequirement(id, partyId, v), onDone) }}>
      <Campo label="Requisito: qué necesita o espera" ancho><textarea autoFocus rows={2} value={v.requirement} onChange={(e) => pon({ requirement: e.target.value })} className={inputCls} /></Campo>
      <Campo label="Origen"><Opciones value={v.source} options={ORIGENES} onChange={(source) => pon({ source })} /></Campo>
      <Campo label="¿Se atiende en el sistema de gestión?">
        <Opciones value={decision} options={[['pendiente', 'Sin decidir'], ['si', 'Sí'], ['no', 'No']] as const}
          onChange={(d) => pon({ addressed: d === 'pendiente' ? null : d === 'si' })} />
      </Campo>
      {v.addressed !== null && (
        <Campo label={v.addressed ? 'Cómo se atiende' : 'Por qué no se atiende'} ancho>
          <textarea rows={2} value={v.treatment} onChange={(e) => pon({ treatment: e.target.value })} className={inputCls} />
        </Campo>
      )}
      <div className="md:col-span-2 flex flex-col gap-3"><Fallo texto={error} /><Botones pending={pending} onCancel={onDone} /></div>
    </form>
  )
}

function Requisito({ q, partyId, editable }: { q: PartyRequirement; partyId: string; editable: boolean }) {
  const [editar, setEditar] = useState(false)
  const cerrado = q.closedAt !== null
  if (editar) return <li className="py-3"><FormRequisito id={q.id} partyId={partyId} inicial={q} onDone={() => setEditar(false)} /></li>
  return (
    <li className="py-3 flex flex-col gap-1.5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p className="font-sora text-[13px] text-ltt flex-1 min-w-[220px] whitespace-pre-line">{q.requirement}</p>
        <span className={`${chip} ${cerrado ? 'border-ltb text-ltt2' : q.addressed === null ? 'border-orb text-or' : q.addressed ? 'border-grb text-gr' : 'border-ltb text-ltt2'}`}>
          {cerrado ? 'Cerrado' : q.addressed === null ? 'Sin decidir' : q.addressed ? 'Se atiende' : 'No se atiende'}
        </span>
      </div>
      <p className="font-sora text-[12.5px] text-ltt2 whitespace-pre-line">
        {REQUIREMENT_SOURCES[q.source]}{q.addressed !== null && `. ${q.addressed ? 'Cómo' : 'Por qué'}: ${q.treatment}`}
      </p>
      {cerrado && <p className="font-sora text-[12.5px] text-ltt2">Cerrado el {dia(q.closedAt!)}: {q.closedReason}</p>}
      {editable && (
        <div className="flex flex-wrap items-center gap-2">
          {!cerrado && <button type="button" aria-label={`${q.addressed === null ? 'Decidir' : 'Editar'} el requisito: ${q.requirement}`} onClick={() => setEditar(true)} className={boton}>{q.addressed === null ? 'Decidir' : 'Editar'}</button>}
          <Cierre entity="requirement" id={q.id} nombre={q.requirement} closed={cerrado} />
        </div>
      )}
    </li>
  )
}

function Parte({ p, canEdit }: { p: InterestedParty; canEdit: boolean }) {
  const [editar, setEditar] = useState(false)
  const [nuevo, setNuevo] = useState(false)
  const cerrada = p.closedAt !== null
  const vigentes = p.requirements.filter((q) => q.closedAt === null)
  const cerrados = p.requirements.filter((q) => q.closedAt !== null)
  return (
    <li className={`${card} p-5 flex flex-col gap-2`}>
      {editar ? <FormParte id={p.id} inicial={p} primero={{ requirement: '', source: 'expectation' }} onDone={() => setEditar(false)} /> : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-sora text-[15px] font-semibold text-ltt">{p.name}</h3>
            <span className={`${chip} border-ltb text-ltt2`}>{KIND_LABEL[p.kind]} · {PARTY_TYPES[p.type]}</span>
          </div>
          {p.notes && <p className="font-sora text-[13px] text-ltt2 whitespace-pre-line">{p.notes}</p>}
          {cerrada && <p className="font-sora text-[12.5px] text-ltt2">Cerrada el {dia(p.closedAt!)}: {p.closedReason}</p>}
        </>
      )}
      {vigentes.length === 0 && !cerrada && (
        <p className="font-sora text-[13px] text-or flex items-center gap-1.5"><AlertTriangle aria-hidden="true" size={13} /> Sin requisitos: añade al menos uno.</p>
      )}
      <ul className="divide-y divide-ltb">
        {[...vigentes, ...cerrados].map((q) => <Requisito key={q.id} q={q} partyId={p.id} editable={canEdit && !cerrada} />)}
      </ul>
      {nuevo && <FormRequisito id={null} partyId={p.id} inicial={{ requirement: '', source: 'expectation', addressed: null, treatment: '' }} onDone={() => setNuevo(false)} />}
      {canEdit && !editar && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {!cerrada && !nuevo && <button type="button" aria-label={`Añadir requisito a ${p.name}`} onClick={() => setNuevo(true)} className={boton}><Plus aria-hidden="true" size={13} /> Añadir requisito</button>}
          {!cerrada && <button type="button" aria-label={`Editar parte: ${p.name}`} onClick={() => setEditar(true)} className={boton}>Editar parte</button>}
          <Cierre entity="party" id={p.id} nombre={p.name} closed={cerrada} que=" parte" />
        </div>
      )}
    </li>
  )
}

function Partes({ view: { registry: { parties }, canEdit, profile } }: { view: ContextView }) {
  const [nueva, setNueva] = useState<{ parte: PartyInput; primero: Primero } | null>(null)
  const sugeridas = partySuggestions(profile, parties.map((p) => p.name))
  const vigentes = parties.filter((p) => p.closedAt === null)
  const cerradas = parties.filter((p) => p.closedAt !== null)
  return (
    <section aria-labelledby="partes" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="partes" className="font-sora text-[17px] font-semibold text-ltt">Partes interesadas ({vigentes.length})</h2>
        {canEdit && !nueva && (
          <button type="button" className={principal}
            onClick={() => setNueva({ parte: { kind: 'external', type: 'customer', name: '', notes: '' }, primero: { requirement: '', source: 'expectation' } })}>
            <Plus aria-hidden="true" size={14} /> Añadir parte interesada
          </button>
        )}
      </div>
      {nueva && <div className={`${card} p-5`}><FormParte id={null} inicial={nueva.parte} primero={nueva.primero} onDone={() => setNueva(null)} /></div>}
      {canEdit && !nueva && (
        <Sugerencias titulos={sugeridas.map((s) => s.name)} donde="Partes habituales"
          onPick={(i) => { const s = sugeridas[i]!; setNueva({ parte: { kind: s.kind, type: s.type, name: s.name, notes: '' }, primero: { requirement: s.requirement, source: s.source } }) }} />
      )}
      {vigentes.length === 0 && <p className="font-sora text-[13px] text-ltt2">Aún no hay ninguna.</p>}
      <ul className="grid grid-cols-1 xl:grid-cols-2 gap-3 items-start">{vigentes.map((p) => <Parte key={p.id} p={p} canEdit={canEdit} />)}</ul>
      <Cerradas total={cerradas.length}><ul className="flex flex-col gap-3">{cerradas.map((p) => <Parte key={p.id} p={p} canEdit={canEdit} />)}</ul></Cerradas>
    </section>
  )
}
