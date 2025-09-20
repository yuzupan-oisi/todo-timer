import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';

const iconVariants = cva('material-icons', {
  variants: {
    size: {
      default: '!text-2xl', // 24px
      sm: '!text-xl', // 20px
      lg: '!text-5xl', // 40px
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
