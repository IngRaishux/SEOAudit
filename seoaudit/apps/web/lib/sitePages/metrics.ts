import { nodesFromBlocks, typesOf } from '@/lib/geo/jsonld';

/** Lo mínimo de una página guardada para calcular sus conteos (ver listPageMetricsBySite). */
export interface PageMetricsSource {
  statusCode?: number | null;
  /** false: rastreada antes de capturar enlaces, imágenes y JSON-LD, aunque sus listas existan vacías. */
  hasSignals: boolean;
  links?: Array<{ url?: string; isExternal?: boolean }>;
  images?: Array<{ alt?: string }>;
  jsonLd?: Array<{ parsed?: unknown }>;
}

export interface PageMetricsValues {
  internalLinks: number;
  externalLinks: number;
  images: number;
  /** Sin alt o con alt vacío: al guardar no se distinguen, y el vacío es válido en imágenes decorativas. */
  imagesWithoutAlt: number;
  schemaTypes: string[];
}

export type PageMetrics =
  /** El sitio se rastreó antes de capturar estos datos */
  | { status: 'recrawl' }
  /** La página no se pudo leer */
  | { status: 'unavailable' }
  | ({ status: 'ok' } & PageMetricsValues);

export function toPageMetrics(page: PageMetricsSource): PageMetrics {
  if (!page.hasSignals) return { status: 'recrawl' };
  if (!page.statusCode) return { status: 'unavailable' };

  // El crawler guarda tel: y mailto: como no externos: solo cuentan las URLs web
  const links = (page.links ?? []).filter((link) => /^https?:/i.test(link.url ?? ''));
  const externalLinks = links.filter((link) => link.isExternal).length;
  const images = page.images ?? [];
  const blocks = (page.jsonLd ?? []).map(({ parsed }) => ({ raw: '', parsed: parsed ?? null, parseError: null }));

  return {
    status: 'ok',
    internalLinks: links.length - externalLinks,
    externalLinks,
    images: images.length,
    imagesWithoutAlt: images.filter((image) => !image.alt?.trim()).length,
    schemaTypes: [...new Set(nodesFromBlocks(blocks).flatMap(typesOf))],
  };
}
