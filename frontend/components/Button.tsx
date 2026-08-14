import { forwardRef } from 'react';
import type { ButtonHTMLAttributes } from 'react';

type Variant = 'solid' | 'ghost' | 'danger';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  loading?: boolean;
}

const variantClasses: Record<Variant, string> = {
  solid: 'bg-accent text-white hover:bg-accent-hover disabled:bg-accent/50',
  ghost: 'bg-transparent text-ink hover:bg-accent-soft disabled:text-muted',
  danger: 'bg-transparent text-danger hover:bg-danger-soft disabled:text-muted',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'solid', loading, disabled, children, className = '', ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={`focus-ring inline-flex items-center justify-center gap-2 rounded px-4 py-2.5 text-sm font-medium transition-colors duration-150 cursor-pointer disabled:cursor-not-allowed ${variantClasses[variant]} ${className}`}
        {...props}
      >
        {loading && (
          <span
            className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
            aria-hidden="true"
          />
        )}
        {children}
      </button>
    );
  }
);
Button.displayName = 'Button';