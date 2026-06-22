import React from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-brand-primary/15 text-brand-primary',
        secondary: 'bg-brand-secondary/15 text-brand-secondary',
        accent: 'bg-brand-accent/15 text-brand-accent',
        success: 'bg-brand-success/15 text-brand-success',
        danger: 'bg-brand-danger/15 text-brand-danger',
        warning: 'bg-brand-warning/15 text-brand-warning',
        muted: 'bg-white/10 text-slate-300',
      },
    },
    defaultVariants: { variant: 'default' },
  }
);

export function Badge({ className, variant, ...props }) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
