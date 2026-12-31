import { privacyPath } from '@/lib/content/legal';
import { freeToolsEnabled, turnstileSiteKey } from '@/lib/free/config';
import { getServerTranslations } from '@/lib/i18n/server';
import type { Language } from '@/lib/i18n/ui';
import type { ToolId } from '@/lib/tools/registry';
import { CharacterCounter } from './CharacterCounter';
import { LlmsTxtGenerator } from './LlmsTxtGenerator';
import { RobotsTxtGenerator } from './RobotsTxtGenerator';
import { SerpSimulator } from './SerpSimulator';

/** Herramienta interactiva que corresponde al campo `tool` del MDX. */
export function ToolWidget({ tool, lang }: { tool: ToolId; lang: Language }) {
  switch (tool) {
    case 'serp-simulator':
      return <SerpSimulator lang={lang} />;
    case 'character-counter':
      return <CharacterCounter lang={lang} />;
    case 'robots-txt':
      return <RobotsTxtGenerator lang={lang} />;
    case 'llms-txt': {
      // Con las herramientas gratuitas apagadas (o sin Turnstile) la página sigue, sin formulario
      const siteKey = turnstileSiteKey();
      if (!freeToolsEnabled() || !siteKey) {
        return (
          <div role="note" className="alert">
            <span>{getServerTranslations(lang).tools.llms.unavailable}</span>
          </div>
        );
      }
      return <LlmsTxtGenerator lang={lang} siteKey={siteKey} privacyHref={privacyPath(lang)} />;
    }
  }
}
