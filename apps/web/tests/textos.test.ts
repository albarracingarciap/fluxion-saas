/**
 * Textos de la interfaz: lo que se ve en pantalla usa los términos de
 * `docs/glosario.md`, no los nombres del código ni jerga en inglés.
 *
 * Se lee el árbol de cada `.tsx` y `.jsx` y se miran solo los textos: contenido JSX,
 * textos dentro de una expresión y los atributos o propiedades que se pintan.
 * Lo que va en formato `<code>` (la API, para quien integra) no cuenta.
 */
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join, relative } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const RAIZ = fileURLToPath(new URL('..', import.meta.url))

/** Término prohibido → el del glosario. */
const TERMINOS: ReadonlyArray<[RegExp, string]> = [
  [/\bslippage\b/i, 'objetivo no alcanzado'],
  [/\bowners?\b/i, 'responsable'],
  [/\bsnapshots?\b/i, 'instantánea'],
  [/\bdeadline\b/i, 'fecha límite'],
  [/\bpipeline\b/i, 'evaluaciones por sistema'],
  [/\b(draft|pending_review|in_review|rejected)\b/i, 'el nombre del estado en español'],
  [/\bcompliance\b/i, 'cumplimiento'],
  [/\bframeworks?\b/i, 'marco'],
  [/\bscore\b/i, 'puntuación'],
  [/\bdashboard\b/i, 'Inicio'],
  [/\bmetadata\b/i, 'datos'],
  [/\bS[_ ]?actual\b/, 'severidad actual'],
  [/\bS_ACTUAL\b|\bD_REAL\b/, 'severidad actual, detectabilidad real'],
  [/\bD_real\b/, 'detectabilidad real'],
  [/\bO_real\b/, 'ocurrencia'],
  [/\bS_default\b/, 'severidad por defecto'],
  [/\bS_residual\b/, 'severidad residual'],
  [/\bAvg\b/, 'media'],
  [/\bFluxion\b/, 'CompaaS IA'],
]

const ATRIBUTOS = new Set([
  'label', 'title', 'placeholder', 'detail', 'hint', 'sub', 'subtitle', 'description', 'desc',
  'aria-label', 'cta', 'text', 'tooltip', 'message', 'helper', 'alt', 'titleSuffix', 'emptyText',
])

function ficheros(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const ruta = join(dir, e.name)
    if (e.isDirectory()) return e.name === 'node_modules' ? [] : ficheros(ruta)
    return /\.[jt]sx$/.test(e.name) ? [ruta] : []
  })
}

function textosVisibles(ruta: string): Array<{ linea: number; texto: string }> {
  const src = ts.createSourceFile(ruta, readFileSync(ruta, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const salida: Array<{ linea: number; texto: string }> = []

  const apuntar = (nodo: ts.Node, texto: string) => {
    if (texto.trim()) salida.push({ linea: src.getLineAndCharacterOfPosition(nodo.getStart()).line + 1, texto: texto.trim() })
  }

  const visitar = (nodo: ts.Node, visible: boolean): void => {
    if (ts.isJsxElement(nodo) && nodo.openingElement.tagName.getText() === 'code') return
    if (ts.isJsxText(nodo)) return apuntar(nodo, nodo.text)

    if (ts.isJsxAttribute(nodo)) {
      const pinta = ATRIBUTOS.has(nodo.name.getText())
      if (nodo.initializer) visitar(nodo.initializer, pinta)
      return
    }
    if (ts.isPropertyAssignment(nodo)) {
      const valor = nodo.initializer
      const directo = ts.isStringLiteralLike(valor) || ts.isTemplateExpression(valor)
      // Un texto con espacios o mayúscula inicial es de pantalla aunque la clave no lo diga.
      visitar(valor, directo && (ATRIBUTOS.has(nodo.name.getText()) || /^[A-ZÁÉÍÓÚ¿]|\s/.test(valor.getText().slice(1, -1))))
      return
    }
    // Se comparan o se usan como clave: no se pintan.
    if (ts.isBinaryExpression(nodo) && /^[!=]==?$/.test(nodo.operatorToken.getText())) return
    if (ts.isConditionalExpression(nodo)) {
      visitar(nodo.condition, false)
      visitar(nodo.whenTrue, visible)
      visitar(nodo.whenFalse, visible)
      return
    }
    if (ts.isCallExpression(nodo) || ts.isElementAccessExpression(nodo)) {
      ts.forEachChild(nodo, (h) => visitar(h, false))
      return
    }
    if (ts.isJsxExpression(nodo) && nodo.expression && !ts.isJsxAttribute(nodo.parent)) {
      visitar(nodo.expression, true)
      return
    }
    if (ts.isStringLiteral(nodo) || ts.isNoSubstitutionTemplateLiteral(nodo)) {
      if (visible) apuntar(nodo, nodo.text)
      return
    }
    if (ts.isTemplateExpression(nodo)) {
      if (visible) apuntar(nodo, [nodo.head.text, ...nodo.templateSpans.map((s) => s.literal.text)].join(' '))
      nodo.templateSpans.forEach((s) => visitar(s.expression, visible))
      return
    }
    ts.forEachChild(nodo, (h) => visitar(h, visible))
  }
  visitar(src, false)
  return salida
}

test('los textos de pantalla usan los términos del glosario', () => {
  const fallos: string[] = []
  for (const ruta of [...ficheros(join(RAIZ, 'app')), ...ficheros(join(RAIZ, 'components'))]) {
    for (const { linea, texto } of textosVisibles(ruta)) {
      for (const [patron, mejor] of TERMINOS) {
        if (patron.test(texto)) {
          fallos.push(`${relative(RAIZ, ruta).replaceAll('\\', '/')}:${linea} «${texto.replace(/\s+/g, ' ').slice(0, 170)}» → ${mejor}`)
        }
      }
    }
  }
  assert.deepEqual(fallos, [])
})

/** Correos, avisos, PDF e instrucciones del asistente: textos que ve una persona y no están en un `.tsx`. */
test('la marca de los textos es CompaaS IA', () => {
  const fallos: string[] = []
  const conExtension = (dir: string, ext: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
      const ruta = join(dir, e.name)
      if (e.isDirectory()) return e.name === 'node_modules' ? [] : conExtension(ruta, ext)
      return e.name.endsWith(ext) ? [ruta] : []
    })
  // Las cabeceras `X-Fluxion-*` son contrato con quien integra: no se tocan.
  const marcaVieja = /(?<!X-)\bFluxion\b/

  for (const ruta of [...conExtension(join(RAIZ, 'app'), '.ts'), ...conExtension(join(RAIZ, 'lib'), '.ts')]) {
    const src = ts.createSourceFile(ruta, readFileSync(ruta, 'utf8'), ts.ScriptTarget.Latest, true)
    const visitar = (nodo: ts.Node): void => {
      if ((ts.isStringLiteralLike(nodo) || ts.isTemplateHead(nodo) || ts.isTemplateMiddle(nodo) || ts.isTemplateTail(nodo)) && marcaVieja.test(nodo.text)) {
        fallos.push(`${relative(RAIZ, ruta).replaceAll('\\', '/')}:${src.getLineAndCharacterOfPosition(nodo.getStart()).line + 1}`)
      }
      ts.forEachChild(nodo, visitar)
    }
    visitar(src)
  }
  const prompts = join(RAIZ, '..', '..', 'services', 'agents', 'fluxion_agents', 'prompts')
  for (const ruta of conExtension(prompts, '.py')) if (marcaVieja.test(readFileSync(ruta, 'utf8'))) fallos.push(relative(RAIZ, ruta))
  assert.deepEqual(fallos, [])
})

test('ningún botón ni enlace se queda sin hacer nada', () => {
  const fallos: string[] = []
  for (const ruta of [...ficheros(join(RAIZ, 'app')), ...ficheros(join(RAIZ, 'components'))]) {
    const src = ts.createSourceFile(ruta, readFileSync(ruta, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
    const visitar = (nodo: ts.Node, enFormulario: boolean): void => {
      let dentro = enFormulario
      if (ts.isJsxElement(nodo) && nodo.openingElement.tagName.getText() === 'form') dentro = true
      if (ts.isJsxOpeningElement(nodo) || ts.isJsxSelfClosingElement(nodo)) {
        const props = nodo.attributes.properties
        const attr = (n: string) => props.find((p) => ts.isJsxAttribute(p) && p.name.getText() === n) as ts.JsxAttribute | undefined
        const tag = nodo.tagName.getText()
        const donde = `${relative(RAIZ, ruta).replaceAll('\\', '/')}:${src.getLineAndCharacterOfPosition(nodo.getStart()).line + 1}`
        const reenvia = props.some((p) => ts.isJsxSpreadAttribute(p))
        if (tag === 'button' && !reenvia && !dentro && !attr('onClick') && !attr('onMouseDown') && !attr('formAction') && attr('type')?.initializer?.getText() !== '"submit"') {
          fallos.push(`${donde} botón sin acción`)
        }
        if ((tag === 'a' || tag === 'Link') && attr('href')?.initializer?.getText() === '"#"') fallos.push(`${donde} enlace a ninguna parte`)
      }
      ts.forEachChild(nodo, (h) => visitar(h, dentro))
    }
    visitar(src, false)
  }
  assert.deepEqual(fallos, [])
})
