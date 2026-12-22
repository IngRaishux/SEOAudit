import { describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/repositories/freeUsageRepository', () => ({ settleCrawl: vi.fn() }));
vi.mock('@/lib/repositories/freeJobRepository', () => ({ completeFreeJob: vi.fn(), failFreeJob: vi.fn(), updateFreeJobProgress: vi.fn() }));

import type { IFreeJob } from '@/lib/models/FreeJob';
import { freeReportEmail } from '@/lib/mail/templates/freeReport';
import { buildFreeReport, isValidEmail, renderFreeReportPdf, reportFileName, reportSummary } from './report';

const good = { title: 'T'.repeat(40), description: 'D'.repeat(140), h1: ['H'], statusCode: 200, wordCount: 10, robots: null };
const pages = Array.from({ length: 20 }, (_, i) => {
  const url = `https://ejemplo.com/página-${i}`;
  return { ...good, url, canonical: url, ...(i === 1 && { title: null, h1: [] }) };
});
const job = {
  url: 'https://ejemplo.com/',
  result: { pages, sitemapTotal: 148, site: { sitemapUrl: '', sitemapSource: 'generic', wordpress: false, seoPlugin: null } },
} as unknown as IFreeJob;
const date = new Date('2026-12-21T12:00:00Z');

describe('buildFreeReport', () => {
  it('cuenta las páginas, el sitemap y los problemas por página', () => {
    const report = buildFreeReport(job, 'es', date);
    expect(report).toMatchObject({ domain: 'ejemplo.com', analyzed: 20, sitemapTotal: 148, withIssues: 1 });
    expect(report.rows).toHaveLength(20);
    expect(report.rows[0].issues).toEqual([]);
    expect(report.rows[1].issues).toEqual(['missing-title', 'missing-h1']);
    expect(reportSummary(report).pages).toContain('20 de 148 páginas');
    expect(reportSummary(buildFreeReport(job, 'en', date)).pages).toContain('20 of 148 pages');
    expect(reportFileName(report)).toBe('reporte-seo-ejemplo.com-2026-12-21.pdf');
  });
});

describe('renderFreeReportPdf', () => {
  it.each(['es', 'en'] as const)('en %s genera un PDF en Node', async (lang) => {
    const pdf = await renderFreeReportPdf(buildFreeReport(job, lang, date));
    expect(Buffer.isBuffer(pdf)).toBe(true);
    const content = pdf.toString('latin1');
    expect(content.startsWith('%PDF')).toBe(true);
    expect(content).toContain(lang === 'es' ? '20 de 148' : '20 of 148');
    expect(content).toContain('https://ejemplo.com/p%C3%A1gina-19');
  });
});

describe('freeReportEmail', () => {
  it('está en el idioma del reporte y lleva el resumen', () => {
    const es = freeReportEmail(buildFreeReport(job, 'es', date));
    const en = freeReportEmail(buildFreeReport(job, 'en', date));
    expect(es.subject).toContain('ejemplo.com');
    expect(es.html).toContain('20 de 148 páginas');
    expect(en.html).toContain('lang="en"');
    expect(en.text).toContain('20 of 148 pages');
  });
});

describe('isValidEmail', () => {
  it.each(['ana@ejemplo.com', 'ana.b+seo@mail.ejemplo.com.mx'])('acepta %s', (v) => expect(isValidEmail(v)).toBe(true));
  it.each(['', 'ana@', 'ana', '@ejemplo.com', 'ana@ejemplo', 'ana@ejemplo..com', 'a@b.com,c@d.com', 'Ana <ana@b.com>', 'a@b.com\nBcc: c@d.com'])(
    'rechaza %j',
    (v) => expect(isValidEmail(v)).toBe(false),
  );
});
