import { forwardRef } from 'react';
import type { HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
}

const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, hover = false, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'bg-[var(--color-card)] rounded-[var(--radius)] border border-[var(--color-border)]',
          'p-6',
          hover &&
            'cursor-pointer transition-all duration-150 ease-out hover:border-[hsl(var(--primary)/0.3)] hover:shadow-[0_0_16px_hsl(217_91%_60%_/_0.05)]',
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';

export default Card;
