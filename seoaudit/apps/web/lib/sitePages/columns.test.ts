import { describe, expect, it } from 'vitest';
import { t as translate } from '@/lib/i18n/ui';
import { BASE_COLUMNS, COLUMN_GROUPS, resolveColumns, SELECTABLE_COLUMNS } from './columns';

const ids = (columns: ReadonlyArray<{ id: string }>) => columns.map((column) => column.id);

describe('catálogo de columnas', () => {
  it('la vista base no incluye og:url', () => {
    expect(ids(BASE_COLUMNS)).toEqual(['url', 'title', 'description', 'languages', 'headings', 'status']);
  });

  it('la URL va siempre primera y no es elegible', () => {
    expect(ids(resolveColumns([]))).toEqual(['url']);
    expect(ids(SELECTABLE_COLUMNS)).not.toContain('url');
  });

  it('sigue el orden del catálogo y no el de selección, e ignora ids desconocidos', () => {
    expect(ids(resolveColumns(['ogTitle', 'nada', 'canonical']))).toEqual(['url', 'canonical', 'ogTitle']);
  });

  it('los grupos del selector contienen todos los atributos una vez, en orden', () => {
    expect(COLUMN_GROUPS.map(({ group }) => group)).toEqual(['base', 'indexing', 'openGraph', 'content', 'structuredData']);
    expect(COLUMN_GROUPS.flatMap(({ columns }) => ids(columns))).toEqual(ids(SELECTABLE_COLUMNS));
    expect(new Set(ids(SELECTABLE_COLUMNS)).size).toBe(17);
  });

  it.each(['es', 'en'] as const)('todas las columnas y grupos tienen texto en %s', (lang) => {
    const keys = [
      ...resolveColumns(ids(SELECTABLE_COLUMNS)).map((column) => column.headerKey),
      ...COLUMN_GROUPS.map(({ group }) => `siteDetails.attributes.groups.${group}`),
    ];
    for (const key of keys) {
      const text = translate(lang, key);
      expect(text, key).toBeTruthy();
      expect(text, key).not.toBe(key);
    }
  });
});
