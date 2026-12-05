import {
  Atom,
  BookOpen,
  Calculator,
  Code2,
  Dna,
  FlaskConical,
  LineChart,
  type LucideIcon,
} from 'lucide-react';
import type { SubjectIconKey } from '@/features/subjects/types/subject';

const ICON_MAP: Record<SubjectIconKey, LucideIcon> = {
  calculator: Calculator,
  atom: Atom,
  flask: FlaskConical,
  dna: Dna,
  code: Code2,
  'book-open': BookOpen,
  'line-chart': LineChart,
};

interface SubjectIconProps {
  icon: SubjectIconKey;
  className?: string;
}

export function SubjectIcon({ icon, className = 'h-4 w-4' }: SubjectIconProps) {
  const Icon = ICON_MAP[icon];
  return <Icon className={className} aria-hidden="true" />;
}
