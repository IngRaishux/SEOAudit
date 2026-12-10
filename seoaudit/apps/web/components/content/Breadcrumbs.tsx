import Link from 'next/link';

export interface Crumb {
  name: string;
  href: string;
}

/** Migas de pan visibles; las mismas que declara el JSON-LD (`BreadcrumbList`). */
export function Breadcrumbs({ items, label }: { items: Crumb[]; label: string }) {
  return (
    <nav aria-label={label} className="breadcrumbs text-sm text-base-content/70">
      <ul>
        {items.map((item, index) =>
          index === items.length - 1 ? (
            <li key={item.href} aria-current="page" className="truncate max-w-[60vw]">
              {item.name}
            </li>
          ) : (
            <li key={item.href}>
              <Link href={item.href}>{item.name}</Link>
            </li>
          )
        )}
      </ul>
    </nav>
  );
}
