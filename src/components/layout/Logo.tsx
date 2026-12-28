import Link from 'next/link';
import { GraduationCap } from 'lucide-react';
import { APP_NAME } from '@/lib/constants';
import { cn } from '@/lib/utils';

interface LogoProps {
  href?: string;
  size?: 'sm' | 'md' | 'lg';
  inverted?: boolean;
  className?: string;
}

export function Logo({
  href = '/',
  size = 'md',
  inverted = false,
  className,
}: LogoProps) {
  const iconSizes = {
    sm: 'h-8 w-8 rounded-lg',
    md: 'h-9 w-9 rounded-xl',
    lg: 'h-11 w-11 rounded-2xl',
  };

  const capSizes = {
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-6 w-6',
  };

  const textSizes = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-xl',
  };

  const content = (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <span
        className={cn(
          'inline-flex items-center justify-center shadow-sm transition-transform',
          iconSizes[size],
          inverted
            ? 'bg-white/20 text-white backdrop-blur-sm ring-1 ring-white/30'
            : 'bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-sky-200'
        )}
      >
        <GraduationCap className={capSizes[size]} aria-hidden="true" />
      </span>
      <span
        className={cn(
          'font-bold tracking-tight',
          textSizes[size],
          inverted ? 'text-white' : 'text-slate-900'
        )}
      >
        {APP_NAME}
      </span>
    </span>
  );

  if (!href) return content;

  return (
    <Link
      href={href}
      className="inline-flex items-center rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
    >
      {content}
    </Link>
  );
}
