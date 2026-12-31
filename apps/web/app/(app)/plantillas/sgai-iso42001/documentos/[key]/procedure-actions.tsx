'use client'

import { useState } from 'react'

import { PROCEDURE_NAME_MAX } from '@/lib/documents/org-procedures'

const boton = 'px-3.5 py-2 rounded-[8px] border border-ltb font-sora text-[12.5px] text-ltt hover:bg-ltcard2 disabled:opacity-50'

/** Formulario de una línea bajo la cabecera: cambiar el nombre o retirar un procedimiento (C-25). */
export function ProcedureForm({ mode, title, pending, onSubmit, onCancel }: {
  mode: 'rename' | 'retire'
  title: string
  pending: boolean
  onSubmit: (value: string) => void
  onCancel: () => void
}) {
  const [value, setValue] = useState(mode === 'rename' ? title : '')
  const retirar = mode === 'retire'
  return (
    <form
      onSubmit={(e) => { e.preventDefault(); onSubmit(value) }}
      className="border border-ltb rounded-[8px] bg-ltcard2 p-3.5 flex flex-col gap-2"
    >
      <label htmlFor="procedimiento-campo" className="font-sora text-[12.5px] text-ltt">
        {retirar ? 'Por qué se retira' : 'Nombre del procedimiento'}
      </label>
      {retirar && (
        <p className="font-sora text-[12.5px] text-ltt2">
          Dejará de estar vigente y su PDF dejará de contar como evidencia. Sus versiones se conservan para consulta. No se puede deshacer.
        </p>
      )}
      <input
        id="procedimiento-campo"
        autoFocus
        value={value}
        maxLength={retirar ? 500 : PROCEDURE_NAME_MAX}
        onChange={(e) => setValue(e.target.value)}
        className="rounded-[8px] border border-ltb bg-ltcard px-3 py-2 font-sora text-[13px] text-ltt"
      />
      <div className="flex gap-2">
        <button type="submit" className={boton} disabled={pending || !value.trim()}>{retirar ? 'Retirar' : 'Guardar nombre'}</button>
        <button type="button" className={boton} disabled={pending} onClick={onCancel}>Cancelar</button>
      </div>
    </form>
  )
}
