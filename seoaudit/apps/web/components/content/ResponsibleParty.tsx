import { responsibleParty } from '@/lib/content/responsible';
import { getServerTranslations } from '@/lib/i18n/server';
import type { Language } from '@/lib/i18n/ui';

/** `<Responsable />` en los textos legales: nombre, domicilio (si está configurado) y correo. */
export function ResponsibleParty({ lang }: { lang: Language }) {
  const labels = getServerTranslations(lang).content.responsible;
  const { name, address, email } = responsibleParty();
  return (
    <ul className="my-4 ml-6 list-disc space-y-2 text-base-content/80">
      <li className="pl-1">
        <strong className="font-semibold text-base-content">{labels.name}:</strong> {name}
      </li>
      {address && (
        <li className="pl-1">
          <strong className="font-semibold text-base-content">{labels.address}:</strong> {address}
        </li>
      )}
      <li className="pl-1">
        <strong className="font-semibold text-base-content">{labels.email}:</strong>{' '}
        <a href={`mailto:${email}`} className="link link-primary">
          {email}
        </a>
      </li>
    </ul>
  );
}
