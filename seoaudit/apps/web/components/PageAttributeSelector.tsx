'use client';

import { useRef, useState } from 'react';
import { RiLayoutColumnLine } from '@remixicon/react';
import { COLUMN_GROUPS, type ColumnId } from '@/lib/sitePages/columns';

type Translate = (path: string) => string;

interface PageAttributeSelectorProps {
  /** Atributos aplicados a la tabla; null es la vista base. */
  applied: ColumnId[] | null;
  onApply: (selected: ColumnId[]) => void;
  t: Translate;
}

/** Menú para elegir los atributos de la tabla. Lo marcado no cambia la tabla hasta aplicarlo. */
export function PageAttributeSelector({ applied, onApply, t }: PageAttributeSelectorProps) {
  const [draft, setDraft] = useState<ColumnId[]>([]);
  const detailsRef = useRef<HTMLDetailsElement>(null);

  function close() {
    detailsRef.current?.removeAttribute('open');
    detailsRef.current?.querySelector('summary')?.focus();
  }

  function toggle(id: ColumnId) {
    setDraft((current) => (current.includes(id) ? current.filter((other) => other !== id) : [...current, id]));
  }

  // static: el panel se ancla a la barra de acciones (relative) y no al botón, para que quepa en cualquier ancho
  return (
    <details
      ref={detailsRef}
      className="dropdown static sm:dropdown-end"
      onKeyDown={(event) => event.key === 'Escape' && close()}
    >
      {/* Al abrir se parte de lo que muestra la tabla. En el clic y no en onToggle, que llega tarde
          si se marca una casilla enseguida con el teclado */}
      <summary className="btn btn-sm btn-outline" onClick={() => setDraft(applied ?? [])}>
        <RiLayoutColumnLine className="size-4" aria-hidden="true" />
        {t('siteDetails.attributes.button')}
        {applied && <span className="badge badge-primary badge-sm">{applied.length}</span>}
      </summary>
      <form
        className="dropdown-content left-0 z-20 w-full max-w-xl rounded-box sm:left-auto border border-base-300 bg-base-100 p-4 shadow"
        onSubmit={(event) => {
          event.preventDefault();
          onApply(draft);
          close();
        }}
      >
        <p className="mb-3 text-sm text-base-content/70">{t('siteDetails.attributes.hint')}</p>
        <div className="grid max-h-[50vh] grid-cols-1 gap-x-6 gap-y-4 overflow-y-auto sm:grid-cols-2">
          {COLUMN_GROUPS.map(({ group, columns }) => (
            <fieldset key={group}>
              <legend className="mb-1 text-xs font-semibold text-base-content/60">
                {t(`siteDetails.attributes.groups.${group}`)}
              </legend>
              {columns.map(({ id, headerKey }) => (
                <label key={id} className="flex cursor-pointer items-center gap-2 py-1 text-sm">
                  <input
                    type="checkbox"
                    className="checkbox checkbox-sm checkbox-primary"
                    checked={draft.includes(id)}
                    onChange={() => toggle(id)}
                  />
                  {t(headerKey)}
                </label>
              ))}
            </fieldset>
          ))}
        </div>
        <div className="mt-4 flex justify-end">
          <button type="submit" className="btn btn-sm btn-primary" disabled={draft.length === 0}>
            {t('siteDetails.attributes.apply')}
          </button>
        </div>
      </form>
    </details>
  );
}
