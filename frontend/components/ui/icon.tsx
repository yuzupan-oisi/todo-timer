import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';

const iconVariants = cva('material-icons', {
  variants: {
    size: {
      default: '!text-2xl leading-none', // 24px
      sm: '!text-xl leading-none', // 20px
      lg: '!text-5xl leading-none', // 40px
    },
  },
  defaultVariants: {
    size: 'default',
  },
});

export interface IconProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof iconVariants> {
  name: string;
}

const Icon = React.forwardRef<HTMLSpanElement, IconProps>(
  ({ className, size, name, ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={cn(iconVariants({ size, className }))}
        {...props}
      >
        {name}
      </span>
    );
  }
);
Icon.displayName = 'Icon';

export { Icon, iconVariants };
