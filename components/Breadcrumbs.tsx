import { Link } from '@/lib/i18n/routing';
import { ChevronRight } from 'lucide-react';

interface BreadcrumbItem {
  href?: string;
  label: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
}

export default function Breadcrumbs({ items }: BreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6">
      <ol className="flex items-center flex-wrap gap-2 text-sm">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          return (
            <li key={index} className="flex items-center gap-2">
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className="text-ocean hover:text-turquoise transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean rounded px-1"
                >
                  {item.label}
                </Link>
              ) : (
                <span className={isLast ? 'text-text font-medium' : 'text-muted'}>
                  {item.label}
                </span>
              )}
              {!isLast && <ChevronRight size={16} className="text-muted" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
