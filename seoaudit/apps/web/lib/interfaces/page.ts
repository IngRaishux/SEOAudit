export interface IPage {
  _id: string;
  siteId: string;
  url: string;
  organizationId: string;
  title?: string;
  statusCode?: number;
  canonical?: string;
  /** undefined: rastreada antes de capturar og:url; null: la página no la declara */
  ogUrl?: string | null;
  headings: string[];
  metaTags: Array<{ name: string; content: string }>;
  createdAt: Date;
  description?: string;
}
