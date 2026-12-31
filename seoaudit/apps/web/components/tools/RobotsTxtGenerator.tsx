'use client';

import { useState, type FormEvent } from 'react';
import { RiAddLine, RiCloseLine } from '@remixicon/react';
import { fill } from '@/components/content/format';
import { useFirstUse } from '@/lib/analytics/freeTools';
import { translations, type Language } from '@/lib/i18n/ui';
import { AI_BOTS, buildRobotsTxt, isValidRobotsPath, isValidSitemapUrl } from '@/lib/tools/robotsTxt';
import { FileOutput } from './FileOutput';

/** Generador de robots.txt con reglas para bots de IA. Todo ocurre en el navegador. */
export function RobotsTxtGenerator({ lang }: { lang: Language }) {
  const t = translations[lang].tools.robots;
  const onUse = useFirstUse('robots_txt');
  const [blocked, setBlocked] = useState<string[]>([]);
  const [paths, setPaths] = useState<string[]>([]);
  const [pathInput, setPathInput] = useState('');
  const [pathError, setPathError] = useState<string | null>(null);
  const [sitemap, setSitemap] = useState('');

  const sitemapValue = sitemap.trim();
  const sitemapError = sitemapValue && !isValidSitemapUrl(sitemapValue) ? t.errors.sitemap : null;
  const content = buildRobotsTxt({ blocked, disallow: paths, sitemap: sitemapValue });

  const setBot = (agent: string, block: boolean) => {
    setBlocked((current) => (block ? [...current.filter((a) => a !== agent), agent] : current.filter((a) => a !== agent)));
    onUse();
  };

  const addPath = (event: FormEvent) => {
    event.preventDefault();
    const value = pathInput.trim();
    if (!isValidRobotsPath(value)) return setPathError(t.errors.path);
    if (paths.includes(value)) return setPathError(t.errors.duplicate);
    setPaths((current) => [...current, value]);
    setPathInput('');
    setPathError(null);
    onUse();
  };

  const removePath = (path: string) => {
    setPaths((current) => current.filter((p) => p !== path));
    onUse();
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
      <div className="space-y-8">
        <fieldset className="min-w-0">
          <legend className="mb-3 text-lg font-semibold text-base-content">{t.bots}</legend>
          <div className="overflow-x-auto rounded-box border border-base-300">
            <table className="table table-sm">
              <thead>
                <tr>
                  <th>{t.bot}</th>
                  <th>{t.company}</th>
                  <th className="text-right">
                    <span className="sr-only">
                      {t.allow} / {t.block}
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {AI_BOTS.map(({ agent, company }) => {
                  const isBlocked = blocked.includes(agent);
                  return (
                    <tr key={agent}>
                      <td className="font-mono text-sm">{agent}</td>
                      <td className="text-base-content/70">{company}</td>
                      <td className="text-right">
                        <div role="radiogroup" aria-label={agent} className="join">
                          <input
                            type="radio"
                            name={`bot-${agent}`}
                            className="join-item btn btn-xs"
                            aria-label={t.allow}
                            checked={!isBlocked}
                            onChange={() => setBot(agent, false)}
                          />
                          <input
                            type="radio"
                            name={`bot-${agent}`}
                            className="join-item btn btn-xs checked:!btn-error"
                            aria-label={t.block}
                            checked={isBlocked}
                            onChange={() => setBot(agent, true)}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </fieldset>

        <form onSubmit={addPath} noValidate className="form-control w-full">
          <div className="label pb-1">
            <label htmlFor="robots-path" className="label-text font-medium">
              {t.disallow}
            </label>
          </div>
          <div className="join w-full">
            <input
              id="robots-path"
              type="text"
              className={`input input-bordered join-item w-full ${pathError ? 'input-error' : ''}`}
              placeholder={t.disallowPlaceholder}
              value={pathInput}
              onChange={(e) => {
                setPathInput(e.target.value);
                setPathError(null);
              }}
              aria-invalid={pathError ? true : undefined}
              aria-describedby={pathError ? 'robots-path-error' : undefined}
            />
            <button type="submit" className="btn btn-primary join-item">
              <RiAddLine className="size-4" aria-hidden="true" />
              {t.add}
            </button>
          </div>
          {pathError && (
            <div className="label pt-1 pb-0">
              <span id="robots-path-error" className="label-text-alt text-error">
                {pathError}
              </span>
            </div>
          )}
          {paths.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-2">
              {paths.map((path) => (
                <li key={path} className="badge badge-lg gap-1 font-mono">
                  {path}
                  <button
                    type="button"
                    className="btn btn-ghost btn-xs btn-circle"
                    aria-label={fill(t.remove, { path })}
                    onClick={() => removePath(path)}
                  >
                    <RiCloseLine className="size-3" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </form>

        <div className="form-control w-full">
          <div className="label pb-1">
            <label htmlFor="robots-sitemap" className="label-text font-medium">
              {t.sitemap}
            </label>
          </div>
          <input
            id="robots-sitemap"
            type="url"
            inputMode="url"
            className={`input input-bordered w-full ${sitemapError ? 'input-error' : ''}`}
            placeholder={t.sitemapPlaceholder}
            value={sitemap}
            onChange={(e) => {
              setSitemap(e.target.value);
              onUse();
            }}
            aria-invalid={sitemapError ? true : undefined}
            aria-describedby={sitemapError ? 'robots-sitemap-error' : undefined}
          />
          {sitemapError && (
            <div className="label pt-1 pb-0">
              <span id="robots-sitemap-error" className="label-text-alt text-error">
                {sitemapError}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="lg:sticky lg:top-24 lg:self-start">
        <FileOutput lang={lang} fileName={t.result} content={content} />
      </div>
    </div>
  );
}
