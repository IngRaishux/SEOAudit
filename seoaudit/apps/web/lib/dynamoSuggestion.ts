import type { SEOSuggestion } from './generateSEOSuggestions';

// Deja únicamente los atributos válidos del item DynamoDB (descarta "url" u otros extras del modelo)
export function toDynamoSuggestion(item: SEOSuggestion): SEOSuggestion {
  return {
    slug: item.slug,
    account: item.account,
    canonicalUrl: item.canonicalUrl,
    description: item.description,
    keywords: item.keywords,
    alternateLanguages: item.alternateLanguages,
    title: item.title,
  };
}

/**
 * Slug para la clave DynamoDB, incluidos prefijos de idioma (/en/, /es-MX/). Solo lleva barra
 * final si la URL la lleva: añadirla siempre apuntaba a una URL que redirige. La portada es /home/.
 */
export function slugFromUrl(url: string): string {
  let pathname: string;
  try {
    pathname = new URL(url).pathname;
  } catch {
    pathname = url;
  }
  const parts = pathname.split('/').filter(Boolean);
  if (parts.length === 0) return '/home/';

  const languagePattern = /^[a-z]{2}(-[a-zA-Z]{2})?$/;
  const languageIndex = parts.findIndex((part) => languagePattern.test(part));
  const segments =
    languageIndex !== -1 && languageIndex < parts.length - 1 ? parts.slice(languageIndex) : [parts[parts.length - 1]];
  const trailing = pathname.endsWith('/') ? '/' : '';
  return `/${segments.join('/')}${trailing}`;
}
