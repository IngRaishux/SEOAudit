import { RiBuilding2Line } from '@remixicon/react';

interface OrgsMockupProps {
  title: string;
  sitesLabel: string;
  organizations: readonly { name: string; sites: number; role: string }[];
}

/** Maqueta de la lista de organizaciones con datos ficticios (ver `LANDING_EXAMPLES`). */
export function OrgsMockup({ title, sitesLabel, organizations }: OrgsMockupProps) {
  return (
    <div className="mockup-window border border-base-300 bg-base-300 min-w-0">
      <div className="bg-base-100 p-4 sm:p-6">
        <p className="font-semibold text-base-content mb-4">{title}</p>
        <ul className="space-y-3">
          {organizations.map((org) => (
            <li
              key={org.name}
              className="flex items-center gap-3 rounded-box border border-base-300 p-3"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-box bg-secondary text-secondary-content">
                <RiBuilding2Line className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-base-content truncate">{org.name}</p>
                <p className="text-sm text-base-content/60">
                  {org.sites} {sitesLabel}
                </p>
              </div>
              <span className="badge badge-outline shrink-0">{org.role}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
