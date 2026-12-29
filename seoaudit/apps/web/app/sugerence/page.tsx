'use client';

import { useState, Suspense, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { BackButton, Dialog, DialogTrigger, Button } from '@seo-optimizer/ui';
import DialogSugestion from '@/components/DialogSugestion';
import { SERPPreview } from '@/components/SERPPreview';
import { generateSEOSuggestions, type SEOSuggestion } from "@/lib/generateSEOSuggestions";
import { applyDetectedAlternates } from "@/lib/hreflang/form";
import type { HreflangAlternate } from "@/lib/hreflang/review";
import { toastError, toastErrorWithRetry, toastSuccess } from '@/lib/toast';
import { formatMessage } from '@/lib/i18n/format';
import { useCurrentLanguage, useI18n } from '@/lib/i18n/useI18n';
import { clientLanguage } from '@/lib/i18n/clientLanguage';
import { translations } from '@/lib/i18n/ui';
import { useSession } from 'next-auth/react';
import { RiFileEditLine, RiSearchLine, RiPriceTag3Line, RiMagicLine, RiDownloadLine, RiPlayLine } from '@remixicon/react';

type SugerenciaTabType = 'form' | 'serp' | 'meta';

const sugerenciaTabs = [
  { id: 'form', labelKey: 'suggestionPage.tabs.form', icon: <RiFileEditLine className="size-4" /> },
  { id: 'serp', labelKey: 'suggestionPage.tabs.serp', icon: <RiSearchLine className="size-4" /> },
  { id: 'meta', labelKey: 'suggestionPage.tabs.meta', icon: <RiPriceTag3Line className="size-4" /> },
] as const;


const mockSuggested = {
  slug: { S: '' },
  account: { S: 'default' },
  canonicalUrl: { S: '' },
  description: { S: '' },
  keywords: { SS: [] as string[] },
  alternateLanguages: {
    M: {
      'en-US': { S: '' },
      'es-MX': { S: '' },
      'x-default': { S: '' },
    },
  },
  title: { S: '' },
};

interface Page {
  _id: string;
  siteId: string;
  url: string;
  title?: string;
  description?: string;
  statusCode?: number;
  canonical?: string;
  headings: string[];
  metaTags?: Array<{ name: string; content: string }>;
  alternates?: HreflangAlternate[];
}

interface PageData {
    url: string;
    title: string | null;
    description: string | null;
    wordCount: number;
  };

/** Nombre del JSON exportado, con marca de tiempo. Fuera del componente: solo se llama al exportar. */
function exportFileName(slug: string): string {
  return `seo-${slug}-${Date.now()}.json`;
}

function SugerenciaContent() {
  const searchParams = useSearchParams();
  const { data: session } = useSession();
  const { t } = useI18n(useCurrentLanguage());

  const targetUrl = searchParams.get('url');
  const pageId = searchParams.get('pageId');
  const siteId = searchParams.get('siteId');

  const [mockPage, setMockPage] = useState<Page | null>(null);
  const [organizationName, setOrganizationName] = useState('default');
  const [fetchingPage, setFetchingPage] = useState(true);
  const [form, setForm] = useState(mockSuggested);
  // Sin pageId/siteId no hay nada que cargar
  const loadingPage = Boolean(pageId && siteId) && fetchingPage;


  useEffect(() => {
    if (!pageId || !siteId) return;

    // Fetch page and site data from MongoDB
    const fetchData = async () => {
      try {
        const [pageRes, siteRes] = await Promise.all([
          fetch(`/api/pages/${pageId}`),
          fetch(`/api/sites/${siteId}`),
        ]);

        if (pageRes.ok) {
          const pageData = await pageRes.json();
          setMockPage(pageData.page);
          // Los idiomas alternos que declara la página precargan el formulario
          setForm((prev) => applyDetectedAlternates(prev, pageData.page?.alternates));
        }

        if (siteRes.ok) {
          const siteData = await siteRes.json();
          const site = siteData.site;

          // Get organization name from site data
          if (site.organizationName) {
            setOrganizationName(site.organizationName);
          }
        }
      } catch (error) {
        console.error('Error fetching data:', error);
        toastError(translations[clientLanguage()].suggestionPage.loadError);
      } finally {
        setFetchingPage(false);
      }
    };

    fetchData();
    // Sin `t`: cambiar de idioma no debe volver a pedir la página ni pisar lo editado
  }, [pageId, siteId]);


  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<SugerenciaTabType>('form');

  const handleSuggestionsGenerated = async (generated: SEOSuggestion) => {
    const suggestions = applyDetectedAlternates(generated, mockPage?.alternates);
    setForm(suggestions);

    // Persistir sugerencias en MongoDB si tenemos pageId y siteId
    if (pageId && siteId) {
      try {
        const res = await fetch('/api/suggestions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            pageId,
            siteId,
            type: 'seo',
            severity: 'medium',
            content: suggestions,
          }),
        });

        if (res.ok) {
          toastSuccess(t('suggestionPage.saved'));
        } else {
          const data = await res.json();
          console.error('Error saving suggestion:', data.error);
          toastError(data.error || t('suggestionPage.saveError'));
        }
      } catch (err) {
        console.error('Error persisting suggestion:', err);
        toastError(t('suggestionPage.saveError'));
      }
    }
  };

  if (loadingPage) {
    return (
      <div className="p-8 text-base-content/70">
        <span className="loading loading-spinner loading-md text-primary mr-2"></span>
        {t('suggestionPage.loadingPage')}
      </div>
    );
  }

  if (!targetUrl) {
    const [before, after] = t('suggestionPage.missingParam').split('{param}');
    return (
      <div className="alert alert-warning p-8">
        <span>{before}<code>url</code>{after}</span>
      </div>
    );
  }

  if (!mockPage) {
    const [before, after] = t('suggestionPage.pageNotFound').split('{url}');
    return (
      <div className="alert alert-error p-8">
        <span>
          {before}
          <span className="font-mono">{targetUrl}</span>
          {after}
        </span>
      </div>
    );
  }

  function updateSimpleField(key: string, value: string) {
    setForm((prev) => ({
      ...prev,
      [key]: { S: value },
    }));
  }

  function updateKeywords(keywords: string[]) {
    setForm((prev) => ({
      ...prev,
      keywords: { SS: keywords },
    }));
  }

  function updateAltLanguage(lang: string, value: string) {
    setForm((prev) => ({
      ...prev,
      alternateLanguages: {
        M: {
          ...prev.alternateLanguages.M,
          [lang]: { S: value },
        },
      },
    }));
  }

  function handleExport() {
    if (!mockPage) return;

    const exported = {
      ...form,
      account: { S: organizationName },
    };

    const blob = new Blob([JSON.stringify(exported, null, 2)], {
      type: "application/json",
    });
    const downloadUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = downloadUrl;
    a.download = `seo-${form.slug.S || new URL(mockPage.url).hostname}-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(downloadUrl);
  }

  // Extraer slug incluyendo patrones de idioma como /en/, /es-MX/, etc
  const urlParts = mockPage.url.split("/").filter(Boolean);
  let slug = "/home/";

  if (urlParts.length > 0) {
    // Buscar si hay un segmento que sea un idioma (en, es, es-MX, etc)
    const languagePattern = /^[a-z]{2}(-[a-zA-Z]{2})?$/;
    const languageIndex = urlParts.findIndex((part) =>
      languagePattern.test(part),
    );

    if (languageIndex !== -1 && languageIndex < urlParts.length - 1) {
      // Si hay un patrón de idioma y hay más segmentos después, incluir idioma + resto
      slug = "/" + urlParts.slice(languageIndex).join("/") + "/";
    } else {
      // Si no hay patrón de idioma, solo tomar el último segmento
      slug = "/" + urlParts[urlParts.length - 1] + "/";
    }
  }

  const handleGenerateAndExport = async () => {
    if (!mockPage) {
      toastError(t('suggestionPage.pageNotLoaded'));
      return;
    }

    if (!session?.user?.organizations || session.user.organizations.length === 0) {
      toastError(t('suggestionPage.organizationError'));
      return;
    }

    setLoading(true);

    try {
      const pageDataToGenerate: PageData = {
        url: mockPage.url,
        title: mockPage.title || null,
        description: mockPage.description || null,
        wordCount: 0,
      };

      const result = await generateSEOSuggestions({
        url: pageDataToGenerate.url,
        title: pageDataToGenerate.title,
        description: pageDataToGenerate.description,
        wordCount: pageDataToGenerate.wordCount,
        accountName: organizationName,
      }, siteId ?? '');
      if (!result.ok) {
        if (result.retryable) toastErrorWithRetry(result.error, handleGenerateAndExport);
        else toastError(result.error);
        return;
      }
      const generated = result.suggestion;
      // Los idiomas detectados en la página prevalecen sobre los propuestos por la IA
      const suggestions = applyDetectedAlternates(generated, mockPage.alternates);

      // Actualizar el form con las sugerencias
      setForm(suggestions);

      // Persistir las sugerencias en MongoDB
      if (pageId && siteId) {
        await fetch('/api/suggestions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            pageId,
            siteId,
            type: 'seo',
            severity: 'medium',
            content: suggestions,
          }),
        });
      }

      // Exportar el JSON directamente (sin esperar actualización de estado)
      const exported = {
        ...suggestions,
        account: { S: organizationName },
      };

      const blob = new Blob([JSON.stringify(exported, null, 2)], {
        type: "application/json",
      });
      const downloadUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = downloadUrl;
      a.download = exportFileName(suggestions.slug?.S || new URL(mockPage.url).hostname);
      a.click();
      URL.revokeObjectURL(downloadUrl);

      // Mostrar confirmación
      toastSuccess(t('suggestionPage.saved'));
    } catch (err) {
      const message = err instanceof Error ? err.message : t('suggestionPage.generateError');
      toastError(message);
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col flex-1 bg-base-200 font-sans p-8 gap-6">
      {/* Overlay de loading */}
    {loading && (
      <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
        <div className="bg-base-100 rounded-lg p-8 flex flex-col items-center gap-4">
          <span className="loading loading-spinner loading-xl text-primary"></span>
          <span className="skeleton skeleton-text p-2">{t('suggestionPage.generatingOverlay')}</span>
        </div>
      </div>
    )}
      {/* Pegado arriba al hacer scroll, para volver sin subir hasta la cabecera */}
      <div className="sticky top-20 z-40 w-fit">
        <BackButton label={t('common.backArrow')} />
      </div>
      {/* Content */}
      <div className="border border-base-300 rounded-lg p-4 bg-base-100">
        <div className="text-xs uppercase tracking-wide text-base-content/70">
          {t('suggestionPage.generatingFor')}
        </div>
        <h1 className="text-xl font-bold mt-1 font-mono break-all">
          {mockPage.url}
        </h1>
        <div className="flex gap-4 text-sm text-base-content/70 mt-2">
          <span>{t('common.status')}: {mockPage.statusCode || '—'}</span>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="bg-base-100 rounded-lg border border-base-300">
        <div className="flex flex-wrap border-b border-base-300">
          {sugerenciaTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as SugerenciaTabType)}
              className={`flex-1 md:flex-none px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-primary text-primary'
                  : 'border-transparent text-base-content/70 hover:text-base-content'
              }`}
            >
              <span className="mr-2">{tab.icon}</span>
              {t(tab.labelKey)}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {/* Sugerencia Tab */}
          {activeTab === 'form' && (
            <div className="grid grid-cols-2 gap-4">
              {/* Columna izquierda: valor original */}
              <div className="flex flex-col gap-3">
                <h2 className="text-sm font-bold uppercase tracking-wide text-base-content/70">
                  {t('suggestionPage.original')}
                </h2>

                <Field label={t('suggestionPage.fields.title')} value={mockPage.title || null} />
                <Field label={t('suggestionPage.fields.description')} value={mockPage.description || null} multiline />
                <Field label={t('suggestionPage.fields.canonical')} value={mockPage.canonical || null} />
                <Field label={t('suggestionPage.fields.slug')} value={slug || "home"} />
              </div>

              {/* Columna derecha: sugerencia editable */}
              <div className="flex flex-col gap-3">
                <h2 className="text-sm font-bold uppercase tracking-wide text-primary">
                  {t('suggestionPage.editable')}
                </h2>

                <EditableField
                  label={t('suggestionPage.fields.slug')}
                  value={form.slug.S}
                  onChange={(v) => updateSimpleField("slug", v)}
                />
                <EditableField
                  label={t('suggestionPage.fields.title')}
                  value={form.title.S}
                  onChange={(v) => updateSimpleField("title", v)}
                  hint={formatMessage(t('suggestionPage.titleHint'), { count: form.title.S.length })}
                />
                <EditableField
                  label={t('suggestionPage.fields.description')}
                  value={form.description.S}
                  onChange={(v) => updateSimpleField("description", v)}
                  hint={formatMessage(t('suggestionPage.descriptionHint'), { count: form.description.S.length })}
                  multiline
                />
                <EditableField
                  label={t('suggestionPage.fields.canonicalUrl')}
                  value={form.canonicalUrl.S}
                  onChange={(v) => updateSimpleField("canonicalUrl", v)}
                />
                <EditableField
                  label={t('suggestionPage.fields.keywords')}
                  value={form.keywords.SS.join(", ")}
                  onChange={(v) =>
                    updateKeywords(
                      v
                        .split(",")
                        .map((k) => k.trim())
                        .filter(Boolean),
                    )
                  }
                  hint={formatMessage(t('suggestionPage.keywordsHint'), { count: form.keywords.SS.length })}
                />
                <div className="border border-primary/40 rounded p-3">
                  <h3 className="text-xs font-semibold text-primary mb-2">
                    {t('suggestionPage.alternateLanguages')}
                  </h3>
                  <EditableField
                    label="en-US"
                    value={form.alternateLanguages.M["en-US"].S}
                    onChange={(v) => updateAltLanguage("en-US", v)}
                  />
                  <EditableField
                    label="es-MX"
                    value={form.alternateLanguages.M["es-MX"].S}
                    onChange={(v) => updateAltLanguage("es-MX", v)}
                  />
                  <EditableField
                    label="x-default"
                    value={form.alternateLanguages.M["x-default"].S}
                    onChange={(v) => updateAltLanguage("x-default", v)}
                  />
                </div>
              </div>
            </div>
          )}

          {/* SERP Preview Tab */}
          {activeTab === 'serp' && (
            <SERPPreview
              title={form.title.S || mockPage.title || t('suggestionPage.noTitle')}
              description={form.description.S || mockPage.description || t('suggestionPage.noDescription')}
              url={mockPage.url}
            />
          )}

          {/* Meta Tags Tab */}
          {activeTab === 'meta' && (
            <div>
              {mockPage.metaTags && mockPage.metaTags.length > 0 ? (
                <div className="space-y-3">
                  {mockPage.metaTags.map((tag, idx) => (
                    <div key={idx} className="p-4 rounded-lg bg-base-200 border border-base-300">
                      <div className="text-sm">
                        <span className="font-mono font-medium text-base-content">{tag.name}</span>
                        <span className="text-base-content/70 ml-2">
                          {tag.content}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center">
                  <p className="text-base-content/70">
                    {t('suggestionPage.noMetaTags')}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 justify-end">
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button
                disabled={loading}
                isLoading={loading}
                loadingText={t('suggestionPage.generating')}
                variant="secondary"
                size="sm"
                icon={<RiMagicLine className="size-4" />}
              >
                {t('suggestionPage.generate')}
              </Button>
            </DialogTrigger>
            <DialogSugestion
              siteId={siteId ?? ''}
              organizationName={organizationName}
              setIsOpen={setIsOpen}
              setIsLoading={setLoading}
              onSuggestionsGenerated={handleSuggestionsGenerated}
              pageData={{
                url: mockPage.url,
                title: mockPage.title || null,
                description: mockPage.description || null,
                wordCount: 0,
              }}
            />
          </Dialog>
          <Button
            onClick={handleExport}
            disabled={loading}
            variant="primary"
            size="sm"
            icon={<RiDownloadLine className="size-4" />}
          >
            {t('suggestionPage.exportJson')}
          </Button>
          <Button
            onClick={handleGenerateAndExport}
            disabled={loading}
            variant="primary"
            size="sm"
            icon={<RiPlayLine className="size-4" />}
          >
            {t('suggestionPage.generateAndExport')}
          </Button>
        </div>
    </div>
  );
}

function Field({
  label,
  value,
  multiline,
}: {
  label: string;
  value: string | null;
  multiline?: boolean;
}) {
  const { t } = useI18n(useCurrentLanguage());
  const empty = !value;
  return (
    <div className="flex flex-col gap-2">
      <label className="text-xs font-semibold text-base-content">{label}</label>
      <div
        className={`p-3 rounded-lg border text-sm ${
          empty
            ? "text-error italic border-error/50 bg-error/5"
            : "border-base-300 bg-base-100"
        } ${multiline ? "min-h-[64px]" : ""}`}
      >
        {value || t('suggestionPage.empty')}
      </div>
    </div>
  );
}

function EditableField({
  label,
  value,
  onChange,
  hint,
  multiline,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  multiline?: boolean;
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap justify-between items-baseline gap-x-2">
        <label className="text-xs font-semibold text-base-content">{label}</label>
        {hint && <span className="text-xs text-base-content/70">{hint}</span>}
      </div>
      {multiline ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="textarea textarea-bordered w-full text-sm min-h-[64px]"
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="input input-bordered w-full text-sm"
        />
      )}
    </div>
  );
}

export default function SugerenciaPage() {
  const { t } = useI18n(useCurrentLanguage());
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-base-100 p-8 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <span className="loading loading-spinner loading-lg text-primary mb-2"></span>
            <p className="text-base-content/70">{t('common.loading')}</p>
          </div>
        </div>
      }
    >
      <SugerenciaContent />
    </Suspense>
  );
}
