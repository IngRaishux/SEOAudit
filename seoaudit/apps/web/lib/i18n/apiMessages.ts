import { formatMessage } from './format';
import { translations, type Language } from './ui';

type ApiMessageKey = keyof typeof translations.es.apiMessages;

interface Pattern {
  key: ApiMessageKey;
  regex: RegExp;
  names: string[];
}

/** "Falta {x}" → /^Falta (.+)$/ y el nombre de cada marcador. */
function toPattern(key: ApiMessageKey, template: string): Pattern {
  const names: string[] = [];
  const source = template
    .split(/\{(\w+)\}/)
    .map((part, index) => {
      if (index % 2 === 0) return part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      names.push(part);
      return '([\\s\\S]+?)';
    })
    .join('');
  return { key, regex: new RegExp(`^${source}$`), names };
}

// El orden de `apiMessages` importa: las plantillas más específicas van antes
const PATTERNS = (Object.keys(translations.es.apiMessages) as ApiMessageKey[]).flatMap((key) => [
  toPattern(key, translations.es.apiMessages[key]),
  toPattern(key, translations.en.apiMessages[key]),
]);

/**
 * Traduce un mensaje conocido de la API, que lo emite siempre en el mismo idioma (unos en español
 * y otros en inglés). Uno desconocido, o ya traducido, se devuelve igual.
 */
export function localizeApiMessage(message: string, lang: Language): string {
  for (const { key, regex, names } of PATTERNS) {
    const match = regex.exec(message);
    if (match) {
      const values = Object.fromEntries(names.map((name, index) => [name, match[index + 1]]));
      return formatMessage(translations[lang].apiMessages[key], values);
    }
  }
  return message;
}
