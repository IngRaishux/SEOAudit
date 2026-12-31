import { ImageResponse } from 'next/og';
import { BRAND_NAME } from '@/lib/brand';

/** Tamaño de la imagen para redes: el que recomiendan Open Graph y la tarjeta grande de X. */
export const OG_IMAGE_SIZE = { width: 1200, height: 630 } as const;

export const OG_IMAGE_CONTENT_TYPE = 'image/png';

/**
 * Colores del tema `cupcake-blue` (tailwind.config.ts) convertidos a hex: Satori no entiende
 * `oklch()`. Si el tema cambia, hay que recalcularlos.
 */
const COLORS = {
  /** base-100: oklch(98.5% 0.008 237) */
  background: '#f5fbff',
  /** base-content: oklch(27% 0.06 252) */
  text: '#0e2743',
  /** primary: oklch(42% 0.13 245) */
  primary: '#00508e',
  /** secondary: oklch(75% 0.183 55.934) */
  secondary: '#ff8904',
} as const;

export interface OgImageTexts {
  title: string;
}

/**
 * Imagen Open Graph de 1200×630 con la marca como texto: el logo SVG usa `<pattern>`, que
 * Satori no garantiza. Usa la tipografía que trae `next/og`, sin descargar fuentes.
 */
export function renderOgImage({ title }: OgImageTexts): ImageResponse {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: COLORS.background,
          color: COLORS.text,
        }}
      >
        <div style={{ display: 'flex', height: 16, backgroundColor: COLORS.primary }} />
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '64px 80px 56px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', fontSize: 40, fontWeight: 700, color: COLORS.primary }}>
            {BRAND_NAME}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', marginBottom: 40 }}>
            <div style={{ display: 'flex', width: 64, height: 8, backgroundColor: COLORS.secondary, marginBottom: 32 }} />
            <div style={{ display: 'flex', fontSize: 80, fontWeight: 700, lineHeight: 1.1, maxWidth: 1000 }}>{title}</div>
          </div>
        </div>
      </div>
    ),
    OG_IMAGE_SIZE
  );
}
