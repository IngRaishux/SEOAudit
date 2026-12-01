import { Landing } from '@/components/landing/Landing';
import { JsonLd } from '@/components/seo/JsonLd';
import { landingMetadata } from '@/lib/landingMetadata';
import { landingJsonLd } from '@/lib/seo/publicSeo';

export function generateMetadata() {
  return landingMetadata('es');
}

export default function Home() {
  return (
    <>
      <JsonLd data={landingJsonLd('es')} />
      <Landing lang="es" />
    </>
  );
}
