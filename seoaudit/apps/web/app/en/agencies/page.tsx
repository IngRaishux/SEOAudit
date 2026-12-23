import { AgencyLanding } from '@/components/agencies/AgencyLanding';
import { JsonLd } from '@/components/seo/JsonLd';
import { agencyMetadata } from '@/lib/landingMetadata';
import { agencyJsonLd } from '@/lib/seo/publicSeo';

export function generateMetadata() {
  return agencyMetadata('en');
}

export default function AgenciesPage() {
  return (
    <>
      <JsonLd data={agencyJsonLd('en')} />
      <AgencyLanding lang="en" />
    </>
  );
}
