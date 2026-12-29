import type { CSSProperties } from 'react';
import type { Metadata } from 'next';
import { getRequestLanguage, serverT } from '@/lib/i18n/server';
import { TranslatedText } from '@/components/TranslatedText';
import { fallbackOpenGraph } from '@/lib/landingMetadata';

// Sin esto, Next pone en los 404 la imagen de app/opengraph-image.tsx, que siempre está en español.
// El noindex lo añade Next en todas las respuestas 404
export async function generateMetadata(): Promise<Metadata> {
  return { openGraph: fallbackOpenGraph(await getRequestLanguage()) };
}

// Mismo aspecto que la 404 incluida en Next, que no se puede importar desde una ruta pública
const styles: Record<'error' | 'desc' | 'h1' | 'h2', CSSProperties> = {
  error: {
    fontFamily: 'system-ui,"Segoe UI",Roboto,Helvetica,Arial,sans-serif,"Apple Color Emoji","Segoe UI Emoji"',
    height: '100vh',
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
  },
  desc: { display: 'inline-block' },
  h1: {
    display: 'inline-block',
    margin: '0 20px 0 0',
    padding: '0 23px 0 0',
    fontSize: 24,
    fontWeight: 500,
    verticalAlign: 'top',
    lineHeight: '49px',
  },
  h2: { fontSize: 14, fontWeight: 400, lineHeight: '49px', margin: 0 },
};

const CSS =
  'body{color:#000;background:#fff;margin:0}.next-error-h1{border-right:1px solid rgba(0,0,0,.3)}@media (prefers-color-scheme:dark){body{color:#fff;background:#000}.next-error-h1{border-right:1px solid rgba(255,255,255,.3)}}';

export default async function NotFound() {
  const message = serverT(await getRequestLanguage(), 'errors.pageNotFound');
  return (
    <>
      <title>{`404: ${message}`}</title>
      <div style={styles.error}>
        <div>
          <style dangerouslySetInnerHTML={{ __html: CSS }} />
          <h1 className="next-error-h1" style={styles.h1}>
            404
          </h1>
          <div style={styles.desc}>
            <h2 style={styles.h2}>
              <TranslatedText path="errors.pageNotFound" />
            </h2>
          </div>
        </div>
      </div>
    </>
  );
}
