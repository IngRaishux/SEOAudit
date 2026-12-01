import { Landing } from '@/components/landing/Landing';
import { JsonLd } from '@/components/seo/JsonLd';
import { landingMetadata } from '@/lib/landingMetadata';
import { landingJsonLd } from '@/lib/seo/publicSeo';

export function generateMetadata() {
  return landingMetadata('en');
}

export default function HomeEn() {
  return (
    <>
      <JsonLd data={landingJsonLd('en')} />
      <Landing lang="en" />
    </>
  );
}
