/** Reemplaza los marcadores `{{nombre}}` de los textos de la landing. */
export const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{\{(\w+)\}\}/g, (_, key: string) => String(values[key] ?? ''));
