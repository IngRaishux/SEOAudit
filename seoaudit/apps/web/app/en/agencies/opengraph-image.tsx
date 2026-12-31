import { getServerTranslations } from '@/lib/i18n/server';
import { OG_IMAGE_CONTENT_TYPE, OG_IMAGE_SIZE, renderOgImage } from '@/lib/seo/ogImage';

const texts = getServerTranslations('en').agencies.ogImage;

export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;
export const alt = texts.alt;

export default function Image() {
  return renderOgImage(texts);
}
