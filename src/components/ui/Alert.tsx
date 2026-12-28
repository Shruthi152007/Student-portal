import { AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

export type AlertVariant = 'error' | 'success' | 'info' | 'warning';

interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  children: React.ReactNode;
  className?: string;
}

const styles: Record<
  AlertVariant,
  { container: string; icon: React.ComponentType<{ className?: string }>; iconColor: string; titleColor: string }
> = {
  error: {
    container: 'border-rose-200 bg-rose-50 text-rose-800',
    icon: AlertCircle,
    iconColor: 'text-rose-500',
    titleColor: 'text-rose-900',
  },
  success: {
    container: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    icon: CheckCircle2,
    iconColor: 'text-emerald-600',
    titleColor: 'text-emerald-900',
  },
  info: {
    container: 'border-sky-200 bg-sky-50 text-sky-900',
    icon: Info,
    iconColor: 'text-sky-600',
    titleColor: 'text-sky-950',
  },
  warning: {
    container: 'border-amber-200 bg-amber-50 text-amber-900',
    icon: AlertTriangle,
    iconColor: 'text-amber-600',
    titleColor: 'text-amber-950',
  },
};

export function Alert({ variant = 'info', title, children, className }: AlertProps) {
  const config = styles[variant];
  const Icon = config.icon;

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex items-start gap-3 rounded-xl border px-4 py-3 text-sm animate-fade-in',
        config.container,
        className
      )}
    >
      <Icon className={cn('mt-0.5 h-4 w-4 shrink-0', config.iconColor)} aria-hidden="true" />
      <div className="min-w-0 flex-1 leading-relaxed">
        {title ? (
          <p className={cn('font-semibold mb-0.5', config.titleColor)}>{title}</p>
        ) : null}
        <div>{children}</div>
      </div>
    </div>
  );
}
