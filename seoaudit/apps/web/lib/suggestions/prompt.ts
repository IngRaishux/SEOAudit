/** Contexto de una página para el prompt: solo datos del rastreo. */
export interface PromptPage {
  url: string;
  title: string | null;
  description: string | null;
  htmlLang?: string | null;
  /** H1 y H2 de la página, en orden. */
  headings?: string[];
}

const MAX_HEADINGS = 12;
const MAX_HEADING_LENGTH = 120;

/** Datos de la página que ve el modelo. Los encabezados anclan lo que la página realmente ofrece. */
export function promptPageContext(page: PromptPage) {
  const headings = (page.headings ?? [])
    .map((h) => h.trim().replace(/\s+/g, ' ').slice(0, MAX_HEADING_LENGTH))
    .filter(Boolean)
    .slice(0, MAX_HEADINGS);
  return {
    url: page.url,
    idioma: page.htmlLang?.trim() || '(desconocido)',
    tituloActual: page.title || '(sin título)',
    descripcionActual: page.description || '(sin descripción)',
    encabezados: headings,
  };
}

/** Forma de cada sugerencia que devuelve el modelo. Slug, canonical e idiomas los pone el código. */
export const PROPOSAL_SHAPE = `{
  "title": "Título optimizado (50-65 caracteres)",
  "description": "Descripción optimizada (150-165 caracteres)",
  "keywords": ["palabra clave 1", "palabra clave 2", "palabra clave 3"]
}`;

export const PROPOSAL_RULES = `- Escribe en el idioma de la página ("idioma"); si es desconocido, en el idioma de su título actual
- El título debe ser descriptivo y contener palabras clave (50-65 caracteres)
- La descripción debe invitar a hacer clic (150-165 caracteres)
- Respeta la ortografía del idioma: en español usa mayúscula solo en la primera palabra, después de dos puntos si inicia una oración completa, y en nombres propios y marcas; nunca escribas cada palabra con mayúscula inicial
- No prometas acciones, resultados, precios, garantías ni funciones que no se desprendan del título, la descripción o los encabezados actuales. Si la página detecta o revisa algo, no digas que lo corrige o lo elimina
- Genera de 3 a 5 palabras clave relevantes, en minúsculas
- No incluyas URLs, slugs ni idiomas alternos: se completan con los datos del rastreo
- Asegura que sean únicos y no genéricos
- Respeta los límites de caracteres`;
