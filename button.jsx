import React from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2 focus-visible:ring-offset-transparent disabled:pointer-events-none disabled:opacity-50 active:scale-[0.97]',
  {
    variants: {
      variant: {
        default: 'bg-brand-gradient text-white shadow-glow hover:shadow-glass-lg hover:brightness-110',
        secondary: 'glass text-slate-100 hover:bg-white/10 dark:text-slate-100',
        ghost: 'hover:bg-white/10 text-slate-200 dark:text-slate-200',
        outline: 'border border-white/15 bg-transparent hover:bg-white/10 text-slate-200',
        danger: 'bg-brand-danger text-white hover:brightness-110 shadow-soft',
        success: 'bg-brand-success text-white hover:brightness-110 shadow-soft',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-8 px-3 text-xs',
        lg: 'h-12 px-6 text-base',
        icon: 'h-10 w-10',
        'icon-sm': 'h-8 w-8',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  }
);

export const Button = React.forwardRef(
  ({ className, variant, size, ...props }, ref) => (
    <button ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  )
);
Button.displayName = 'Button';

export { buttonVariants };
