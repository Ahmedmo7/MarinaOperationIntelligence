import { cn } from '../lib/utils';
import { Severity } from '../types';

interface BadgeProps {
  severity?: Severity;
  status?: string;
  children: React.ReactNode;
  className?: string;
}

export default function Badge({ severity, status, children, className }: BadgeProps) {
  const severityColors = {
    high: 'bg-red-100 text-red-800',
    medium: 'bg-yellow-100 text-yellow-800',
    low: 'bg-blue-100 text-blue-800',
  };

  const statusColors: Record<string, string> = {
    open: 'bg-blue-100 text-blue-800',
    complete: 'bg-green-100 text-green-800',
    closed: 'bg-gray-100 text-gray-800',
    approved: 'bg-green-100 text-green-800',
    draft: 'bg-gray-100 text-gray-800',
  };

  let colorClass = 'bg-gray-100 text-gray-800';

  if (severity) {
    colorClass = severityColors[severity];
  } else if (status) {
    colorClass = statusColors[status.toLowerCase()] || colorClass;
  }

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        colorClass,
        className
      )}
    >
      {children}
    </span>
  );
}
