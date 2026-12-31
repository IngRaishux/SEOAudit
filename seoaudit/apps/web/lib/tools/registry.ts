// Sin imports con alias `@/`: este módulo lo usa también `content-collections.ts`

/** Herramientas interactivas: el campo `tool` del MDX de cada herramienta elige una. */
export const TOOL_IDS = ['serp-simulator', 'character-counter', 'robots-txt', 'llms-txt'] as const;
export type ToolId = (typeof TOOL_IDS)[number];
