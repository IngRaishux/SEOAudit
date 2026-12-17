import mongoose from 'mongoose';
import connectMongoose from '@/lib/db/mongoose';
import Page from '@/lib/models/Page';
import type { HreflangAlternate } from '@/lib/hreflang/review';
import { toPageMetrics, type PageMetrics, type PageMetricsSource } from '@/lib/sitePages/metrics';

export async function createPage(data: {
  siteId: string;
  url: string;
  organizationId: string;
  title?: string;
  description?: string;
  statusCode?: number;
  contentLength?: number;
  contentType?: string;
  canonical?: string;
  ogUrl?: string | null;
  headings?: string[];
  links?: Array<{ url: string; text?: string; isExternal?: boolean }>;
  metaTags?: Array<{ name: string; content: string }>;
  images?: Array<{ url: string; alt?: string }>;
  jsonLd?: Array<{ raw: string; parsed: unknown | null; parseError: string | null }>;
  bodyText?: string;
  footerText?: string;
  textTruncated?: boolean;
}) {
  await connectMongoose();
  const page = new Page(data);
  return page.save();
}

export async function createPages(pages: Parameters<typeof createPage>[0][]) {
  await connectMongoose();
  return Page.insertMany(pages);
}

/** Idioma, encabezados y hreflang de una página rastreada, para completar una sugerencia SEO. */
export async function findCrawledPageFacts(siteId: string, url: string) {
  await connectMongoose();
  const page = (await Page.findOne({ siteId, url }).select('htmlLang headings alternates').lean()) as {
    htmlLang?: string;
    headings?: string[];
    alternates?: HreflangAlternate[];
  } | null;
  return {
    htmlLang: page?.htmlLang ?? null,
    headings: page?.headings ?? [],
    alternates: page?.alternates,
  };
}

export async function getPageById(pageId: string) {
  await connectMongoose();
  return Page.findById(pageId).populate('siteId').lean();
}

export async function listPagesBySite(
  siteId: string,
  options: { limit?: number; skip?: number } = {}
) {
  await connectMongoose();
  const { limit = 100, skip = 0 } = options;
  const query = Page.find({ siteId })
    .select('_id siteId url organizationId title description statusCode canonical ogUrl headings metaTags alternates htmlLang createdAt')
    // _id crece en el orden de inserción (el del sitemap): orden estable para que la vista y
    // "Generar todas" tomen las mismas páginas bajo el tope
    .sort({ _id: 1 })
    .skip(skip);

  // limit <= 0 significa "sin límite" (traer todas las páginas del sitio)
  if (limit > 0) {
    query.limit(limit);
  }

  return query.lean();
}

/**
 * Conteos por página (enlaces, imágenes, tipos de schema) para la vista de páginas, por _id. Mismo
 * orden y tope que listPagesBySite. Los arreglos y el texto no salen del servidor.
 */
export async function listPageMetricsBySite(siteId: string, { limit }: { limit: number }): Promise<Map<string, PageMetrics>> {
  await connectMongoose();
  const pages = await Page.aggregate<PageMetricsSource & { _id: mongoose.Types.ObjectId }>([
    // aggregate no convierte tipos como find
    { $match: { siteId: new mongoose.Types.ObjectId(siteId) } },
    { $sort: { _id: 1 } },
    { $limit: limit },
    {
      $project: {
        statusCode: 1,
        'links.url': 1,
        'links.isExternal': 1,
        'images.alt': 1,
        'jsonLd.parsed': 1,
        hasSignals: { $eq: [{ $type: '$bodyText' }, 'string'] },
      },
    },
  ]);
  return new Map(pages.map((page) => [page._id.toString(), toPageMetrics(page)]));
}

export async function countPagesBySite(siteId: string) {
  await connectMongoose();
  return Page.countDocuments({ siteId });
}

export async function updatePage(
  pageId: string,
  data: Partial<{
    title: string;
    description: string;
    statusCode: number;
    contentLength: number;
    canonical: string;
  }>
) {
  await connectMongoose();
  return Page.findByIdAndUpdate(pageId, data, { new: true }).lean();
}

export async function deletePage(pageId: string) {
  await connectMongoose();
  return Page.findByIdAndDelete(pageId);
}

export async function deletePagesBySite(siteId: string) {
  await connectMongoose();
  return Page.deleteMany({ siteId });
}

/** Páginas con las señales que usa la capa GEO (JSON-LD, links, texto). */
export async function listGeoPagesBySite(siteId: string) {
  await connectMongoose();
  return Page.find({ siteId })
    .select('_id url statusCode title description canonical links images metaTags jsonLd bodyText footerText')
    .lean();
}
