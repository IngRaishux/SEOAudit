import { AgencyLanding } from '@/components/agencies/AgencyLanding';
import { JsonLd } from '@/components/seo/JsonLd';
import { agencyMetadata } from '@/lib/landingMetadata';
import { agencyJsonLd } from '@/lib/seo/publicSeo';

export function generateMetadata() {
  return agencyMetadata('es');
}

export default function AgenciasPage() {
  return (
    <>
      <JsonLd data={agencyJsonLd('es')} />
      <AgencyLanding lang="es" />
    </>
  );
}
