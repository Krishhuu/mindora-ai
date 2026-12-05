import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

interface PlaceholderPageProps {
  title: string;
  description: string;
  badgeText?: string;
  icon: LucideIcon;
  children?: ReactNode;
}

export function PlaceholderPage({
  title,
  description,
  badgeText = 'Planned module',
  icon: Icon,
  children,
}: PlaceholderPageProps) {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Badge tone="accent">
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{badgeText}</span>
        </Badge>
        <h1 className="text-2xl font-semibold tracking-tight text-text sm:text-3xl">{title}</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-text-muted sm:text-base">
          {description}
        </p>
      </div>

      {children ? <Card>{children}</Card> : null}
    </div>
  );
}
