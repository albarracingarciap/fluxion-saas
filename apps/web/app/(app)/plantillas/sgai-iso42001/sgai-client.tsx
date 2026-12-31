'use client'

import { useState, useTransition } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { AlertCircle, AlertTriangle, ArrowRight, CheckCircle2, Circle, CircleDashed, Loader2, ShieldCheck } from 'lucide-react'

import { StepRail } from '@/components/journey/StepRail'
import { clauseHref, ISO_HREF, isoStepOf, SOA_HREF, type IsoItem, type IsoStepKey } from '@/lib/iso/journey'
import { SCOPE_DOC_HREF } from '@/lib/documents/org-scope'
import { SYSTEM_DOC_HREF } from '@/lib/documents/org-system'
import { managementReviewDue } from '@/lib/iso/management-review'
import { byChapter, sgaiTotalChanged } from '@/lib/iso/management-system'

import { saveSgaiScope, type SgaiView } from './actions'
import { Clausula, EstadoClausula } from './clausula'

const card = 'bg-ltcard border border-ltb rounded-[12px]'
const label = 'font-plex text-[10px] uppercase tracking-[0.7px] text-lttm'
const inputCls =
  'w-full px-3 py-2 rounded-[8px] border border-ltb bg-ltcard font-sora text-[13px] text-ltt outline-none focus:border-brand-cyan disabled:opacity-60'
const enlace = 'text-brand-blue hover:underline'
const boton = 'inline-flex items-center gap-2 px-4 py-2 rounded-[9px] font-sora text-[13px] font-medium text-white bg-brand-blue hover:opacity-90 transition-opacity disabled:opacity-50 shrink-0'

const dia = (iso: string) => iso.slice(0, 10).split('-').reverse().join('/')

/**
 * Sistema de gestión ISO/IEC 42001: recorrido en seis pasos (rediseño, fase 6).
 * Las reglas de cada paso están en `lib/iso/journey.ts`. El paso y la cláusula
 * abiertos van en la dirección (`?paso=`, `?clausula=`).
 */
export function SgaiClient({ view }: { view: SgaiView }) {
  const params = useSearchParams()
  const { journey } = view
  // El de entrada se fija al abrir: guardar algo no cambia de paso a quien lo está leyendo.
  const [inicial] = useState<IsoStepKey>(journey.current ?? journey.alerts[0]?.step ?? 'alcance')
  const elegido = isoStepOf(params.get('paso')) ?? inicial
  const abierta = params.get('clausula')
  const visible = journey.steps.find((s) => s.key === elegido)!
  const capitulos = byChapter(view.obligations.filter((o) => (visible.clauses as readonly string[]).includes(o.code)))

  // Sin volver a pedir la página: solo cambia lo que se muestra.
  const ir = (paso: IsoStepKey, clausula: string | null = null) =>
    window.history.replaceState(null, '', `${ISO_HREF}?paso=${paso}${clausula ? `&clausula=${clausula}` : ''}`)

  // Dentro de la página, el enlace lleva al contenido del paso, también si ya estaba abierto.
  const enlaceA = (href: string) => href.startsWith(ISO_HREF)
    ? { href, scroll: false, onClick: () => document.getElementById('paso-titulo')?.scrollIntoView({ block: 'start', behavior: 'smooth' }) }
    : { href }

  return (
    <div className="max-w-[1280px] w-full mx-auto flex flex-col gap-6 animate-fadein pb-16">
      <header>
        <p className="font-plex text-[11px] uppercase tracking-[1px] text-lttm flex items-center gap-1.5">
          <ShieldCheck aria-hidden="true" size={13} /> ISO 42001
        </p>
        <h1 className="font-sora font-bold text-[30px] leading-tight text-ltt mt-2">Sistema de gestión de la IA</h1>
        <p className="font-sora text-[14px] text-ltt2 mt-2 max-w-[760px]">
          Seis pasos para construir el sistema de gestión de la organización según ISO/IEC 42001. Puedes adelantar cualquiera.
          Recogen las {view.obligations.length} cláusulas de los capítulos 4 a 10 de la norma. Completarlas no equivale a una certificación.
        </p>
        <button type="button" onClick={() => document.getElementById('todas-titulo')?.scrollIntoView({ block: 'start', behavior: 'smooth' })}
          className={`mt-2 font-sora text-[13px] ${enlace}`}>
          Ver todas las cláusulas
        </button>
      </header>

      <section aria-label="Recorrido de ISO 42001" className="rounded-[10px] border border-ltb bg-ltcard shadow-sm overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-ltb bg-ltcard2">
          <div className="min-w-0">
            <h2 className="font-sora text-[14px] font-semibold text-ltt">{journey.label}</h2>
            <p className="font-sora text-[12.5px] text-ltt2 mt-0.5">
              {journey.next ? `Lo siguiente: ${journey.next.action}` : 'El sistema de gestión está al día.'}
            </p>
          </div>
          {journey.next && (
            <Link {...enlaceA(journey.next.href)} className={boton}>
              Continuar <ArrowRight aria-hidden="true" className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
        <StepRail steps={journey.steps} selected={elegido} onSelect={(k) => ir(k)} />
        {journey.alerts.length > 0 && (
          <div className="mx-4 mb-4 rounded-[8px] border border-orb bg-ordim px-3 py-2">
            <p className="flex items-center gap-1.5 font-sora text-[12.5px] font-semibold text-ltt">
              <AlertTriangle aria-hidden="true" className="w-3.5 h-3.5 text-or" /> Hay algo vencido
            </p>
            <ul className="mt-1 flex flex-col gap-0.5">
              {journey.alerts.map((a) => (
                <li key={a.key}><Link {...enlaceA(a.href)} className="font-sora text-[12.5px] text-ltt underline hover:text-brand-blue">{a.action}</Link></li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section aria-labelledby="paso-titulo" className="flex flex-col gap-3">
        <div>
          <h2 id="paso-titulo" className="scroll-mt-4 font-sora text-[17px] font-semibold text-ltt">{visible.number}. {visible.label}</h2>
          <p className="font-sora text-[13px] text-ltt2 mt-0.5">{visible.help}</p>
        </div>

        {elegido === 'alcance' && <Alcance view={view} />}
        {elegido === 'declaracion' && <Declaracion view={view} items={visible.items} />}
        {elegido === 'clausulas' && <Datos view={view} />}
        {elegido === 'revision' && <Revision view={view} />}

        {capitulos.map((c) => (
          <div key={c.number} className="flex flex-col gap-3">
            {capitulos.length > 1 && <h3 className="font-sora text-[14px] font-semibold text-ltt mt-2">Capítulo {c.number} · {c.title}</h3>}
            {c.items.map((o) => (
              <Clausula
                // Al cambiar lo guardado, el formulario vuelve a partir de ello.
                key={`${o.code}:${o.status}:${o.resolutionNotes}`}
                o={o}
                view={view}
                abierta={abierta === o.code}
                onToggle={() => ir(elegido, abierta === o.code ? null : o.code)}
              />
            ))}
          </div>
        ))}
      </section>

      <Todas view={view} />
    </div>
  )
}

/** Las cláusulas de la norma en un solo sitio, por capítulo. Cada una abre su ficha en el paso al que pertenece. */
function Todas({ view: { obligations, journey } }: { view: SgaiView }) {
  const resueltas = obligations.filter((o) => o.status === 'resolved').length
  const pasoDe = (code: string) => journey.steps.find((s) => (s.clauses as readonly string[]).includes(code))!.key
  return (
    <section aria-labelledby="todas-titulo" className={`${card} p-5`}>
      <h2 id="todas-titulo" className="scroll-mt-4 font-sora text-[17px] font-semibold text-ltt">Todas las cláusulas</h2>
      <p className="font-sora text-[13px] text-ltt2 mt-0.5">
        {resueltas} de {obligations.length} resueltas.
        {sgaiTotalChanged(obligations) && ' Antes se seguían 12 y ahora todas las de la norma: el avance baja, pero lo ya resuelto se conserva.'}
      </p>
      <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-x-8 gap-y-5">
        {byChapter(obligations).map((c) => (
          <div key={c.number}>
            <h3 className="font-sora text-[13px] font-semibold text-ltt pb-1.5 border-b border-ltb">
              {c.number}. {c.title}
              <span className="font-normal text-ltt2"> · {c.items.filter((o) => o.status === 'resolved').length} de {c.items.length}</span>
            </h3>
            <ul className="divide-y divide-ltb">
              {c.items.map((o) => (
                <li key={o.code}>
                  <Link href={clauseHref(pasoDe(o.code), o.code)} scroll={false} className="group flex items-center gap-3 py-2 font-sora text-[13px] text-ltt">
                    <span className="w-11 shrink-0 font-plex text-[11.5px] text-ltt2">{o.clause}</span>
                    <span className="flex-1 min-w-0 group-hover:text-brand-blue group-hover:underline">{o.title}</span>
                    <EstadoClausula status={o.status} propuesta={o.proposal !== null} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}

/** Lo que acredita la aplicación; de aquí salen las propuestas de las cláusulas. */
function Datos({ view: { facts: f } }: { view: SgaiView }) {
  return (
    <dl className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
      {[
        ['Evaluación de riesgos aprobada', `${f.riskEvaluationApproved} de ${f.inScopeSystems}`, 'sistemas del alcance'],
        ['Plan de tratamiento aprobado', `${f.planApproved} de ${f.inScopeSystems}`, 'sistemas del alcance'],
        ['AISIA aprobada', `${f.aisiaApproved} de ${f.inScopeSystems}`, 'sistemas del alcance'],
        ['Alfabetización en IA', `${f.literacyMembers} de ${f.activeMembers}`, 'miembros activos'],
      ].map(([k, v, detalle]) => (
        <div key={k} className={`${card} px-4 py-3`}>
          <dt className={label}>{k}</dt>
          <dd className="font-sora text-[17px] text-ltt font-bold mt-1">{v} <span className="text-[12px] font-normal text-ltt2">{detalle}</span></dd>
        </div>
      ))}
    </dl>
  )
}

function Alcance({ view }: { view: SgaiView }) {
  const router = useRouter()
  const [pending, start] = useTransition()
  const { scope, facts: { scopeDocument, systemDocument } } = view
  const [text, setText] = useState(scope.text)
  const [tags, setTags] = useState(scope.tags)
  const [mensaje, setMensaje] = useState<{ error: boolean; texto: string } | null>(null)
  // Las del alcance que ya no lleva ningún sistema también se muestran, para poder quitarlas.
  const disponibles = Array.from(new Set([...scope.systems.flatMap((s) => s.tags), ...scope.tags])).sort()
  const dentro = scope.systems.filter((s) => tags.length === 0 || s.tags.some((t) => tags.includes(t)))
  const bloqueado = scope.blocked !== null

  function guardar() {
    setMensaje(null)
    start(async () => {
      const res = await saveSgaiScope({ text, tags })
      if ('error' in res) return setMensaje({ error: true, texto: res.error })
      setMensaje({ error: false, texto: 'Alcance guardado.' })
      router.refresh()
    })
  }

  return (
    <div className={`${card} p-5 flex flex-col gap-4`}>
      <p className="font-sora text-[12.5px] text-ltt2">
        {scopeDocument ? (
          <>
            <Link href={SCOPE_DOC_HREF} className={enlace}>Documento de alcance</Link>, versión {scopeDocument.version}, aprobado el {dia(scopeDocument.approvedAt)}.
            {!scopeDocument.sameSystems && <span className="text-or"> Los sistemas del alcance han cambiado desde entonces: conviene preparar una versión nueva.</span>}
          </>
        ) : (
          <>Lo que se describe aquí es el resumen que lleva la Declaración. El alcance completo se redacta y se aprueba en el <Link href={SCOPE_DOC_HREF} className={enlace}>documento de alcance</Link>, todavía sin versión vigente.</>
        )}
      </p>
      <p className="font-sora text-[12.5px] text-ltt2">
        {systemDocument ? (
          <>
            <Link href={SYSTEM_DOC_HREF} className={enlace}>Descripción del sistema de gestión</Link>, versión {systemDocument.version}, aprobada el {dia(systemDocument.approvedAt)}.
            {systemDocument.changes && <span className="text-or"> Ha habido cambios después. {systemDocument.changes}</span>}
          </>
        ) : (
          <>Los procesos y quién responde de cada uno se redactan y se aprueban en la <Link href={SYSTEM_DOC_HREF} className={enlace}>descripción del sistema de gestión</Link>, todavía sin versión vigente.</>
        )}
      </p>
      {bloqueado && (
        <p className="font-sora text-[12.5px] text-ltt2">
          {scope.blocked} El alcance forma parte de la <Link href={SOA_HREF} className={enlace}>Declaración de Aplicabilidad</Link>.
        </p>
      )}
      <div>
        <label htmlFor="alcance-texto" className={label}>Descripción del alcance</label>
        <textarea id="alcance-texto" value={text} onChange={(e) => setText(e.target.value)} rows={4} disabled={bloqueado}
          placeholder="Qué actividades, áreas y sedes entran en el sistema de gestión, y cuáles quedan fuera" className={`${inputCls} mt-1.5 resize-y`} />
      </div>
      <fieldset disabled={bloqueado}>
        <legend className={label}>Etiquetas de los sistemas incluidos</legend>
        <p className="font-sora text-[12px] text-ltt2 mt-1">Entran los sistemas con alguna de las etiquetas elegidas. Sin elegir ninguna, entran todos.</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {disponibles.length === 0 && <span className="font-sora text-[12.5px] text-lttm">Ningún sistema tiene etiquetas: se añaden en la ficha de cada uno.</span>}
          {disponibles.map((t) => (
            <label key={t} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[7px] border border-ltb font-sora text-[12.5px] text-ltt cursor-pointer">
              <input type="checkbox" checked={tags.includes(t)} className="accent-[var(--brand-cyan,#00a3c4)]"
                onChange={() => setTags((p) => p.includes(t) ? p.filter((x) => x !== t) : [...p, t])} />
              {t}
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <p className={label}>Sistemas dentro del alcance · {dentro.length} de {scope.systems.length}</p>
        {dentro.length === 0 ? (
          <p className="font-sora text-[12.5px] text-ltt2 mt-1.5">
            Ninguno. {scope.systems.length === 0
              ? <>Registra el primero en <Link href="/inventario/nuevo" className={enlace}>Inventario</Link>.</>
              : 'Elige otra etiqueta o quítalas todas.'}
          </p>
        ) : (
          <ul className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 max-h-[140px] overflow-y-auto">
            {dentro.map((s) => <li key={s.id}><Link href={`/inventario/${s.id}`} className={`font-sora text-[12.5px] ${enlace}`}>{s.name}</Link></li>)}
          </ul>
        )}
      </div>
      {!bloqueado && (
        <div className="flex items-center gap-3">
          <button type="button" onClick={guardar} disabled={pending} className={boton}>
            {pending && <Loader2 aria-hidden="true" size={13} className="animate-spin" />} Guardar alcance
          </button>
          {mensaje && (
            <p role="status" className={`font-sora text-[12.5px] flex items-center gap-1.5 ${mensaje.error ? 'text-re' : 'text-gr'}`}>
              {mensaje.error ? <AlertCircle aria-hidden="true" size={13} /> : <CheckCircle2 aria-hidden="true" size={13} />} {mensaje.texto}
            </p>
          )}
        </div>
      )}
    </div>
  )
}

function Declaracion({ view: { soa }, items }: { view: SgaiView; items: IsoItem[] }) {
  return (
    <div className={`${card} p-5 flex flex-wrap items-start justify-between gap-5`}>
      <ul className="flex-1 min-w-[280px] flex flex-col gap-2">
        {items.map((i) => {
          const Icono = i.done ? CheckCircle2 : i.notYet ? CircleDashed : Circle
          return (
            <li key={i.key} className="flex items-start gap-2 font-sora text-[13px] text-ltt">
              <Icono aria-hidden="true" className={`w-4 h-4 shrink-0 mt-px ${i.done ? 'text-gr' : i.notYet || i.optional ? 'text-lttm' : 'text-or'}`} />
              <span className={i.done || i.notYet ? 'text-ltt2' : ''}>
                {i.done || i.notYet ? i.label : i.action}
                <span className="text-lttm"> · {i.done ? 'hecho' : i.notYet ? 'aún no toca' : i.optional ? 'no bloquea' : 'pendiente'}</span>
              </span>
            </li>
          )
        })}
      </ul>
      <Link href={SOA_HREF} className={boton}>
        {soa.initialized ? 'Abrir la Declaración' : 'Empezar la Declaración'} <ArrowRight aria-hidden="true" className="w-3.5 h-3.5" />
      </Link>
    </div>
  )
}

function Revision({ view: { facts, review } }: { view: SgaiView }) {
  const ultima = facts.lastManagementReviewAt
  return (
    <div className={`${card} p-5 flex flex-col gap-3 font-sora text-[13px] text-ltt`}>
      <p>
        {ultima
          ? <>Última revisión: {dia(ultima)}. La próxima, antes del {dia(managementReviewDue(ultima, new Date().toISOString()).dueDate)}.</>
          : 'No consta ninguna revisión por la dirección.'}
      </p>
      {review.sessions.length > 0 && (
        <ul className="divide-y divide-ltb border-y border-ltb">
          {review.sessions.map((s) => (
            <li key={s.id}>
              <Link href={`/organizacion/sesiones/${s.id}`} className="flex justify-between gap-4 py-2 hover:text-brand-blue">
                <span>Sesión{s.number !== null && ` ${s.number}`} · {dia(s.date)}</span><span className="text-ltt2">{s.status}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <p className="text-ltt2">
        {review.committee
          ? 'Es una sesión del comité Revisión por la Dirección. Al cerrarla, su acta se vincula a la cláusula de abajo.'
          : 'Antes hay que constituir el comité Revisión por la Dirección.'}{' '}
        <Link href="/organizacion?tab=comites" className={enlace}>
          {!review.canSchedule ? 'Ver los comités' : review.committee ? 'Convocar una sesión' : 'Constituir el comité'}
        </Link>
      </p>
    </div>
  )
}
