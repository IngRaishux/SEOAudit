import { publishedContent } from '@/lib/content';
import { buildLlmsTxt } from '@/lib/seo/publicSeo';

export function GET() {
  return new Response(buildLlmsTxt(publishedContent()), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
}
