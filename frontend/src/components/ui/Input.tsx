import { forwardRef } from 'react';
import type { InputHTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, type = 'text', ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="mb-2 block text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--color-text-muted)]">
            {label}
          </label>
        )}
        <input
          type={type}
          ref={ref}
          className={cn(
            'ui-input',
            'h-11 w-full rounded-[var(--radius)] px-4 text-sm',
            'bg-[hsl(var(--secondary)/0.5)] text-[var(--color-text)]',
            'border border-[var(--color-border)]',
            'focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)] focus:outline-none',
            'transition-colors duration-200 ease-out',
            'placeholder:text-[var(--color-text-muted)]',
            error && 'border-[var(--color-error)] focus:border-[var(--color-error)]',
            className
          )}
          {...props}
        />
        {error && (
          <p className="mt-1 text-sm text-[var(--color-error)]">{error}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;
