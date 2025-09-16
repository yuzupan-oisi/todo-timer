import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import { Icon, type IconProps } from '@/components/ui/icon';

const iconButtonVariants = cva(
  'inline-flex items-center justify-center rounded-full transition-colors disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'hover:bg-accent hover:text-accent-foreground',
        ghost: 'hover:bg-accent hover:text-accent-foreground',
        destructive: 'text-destructive hover:bg-destructive/10',
      },
    },
    defaultVariants: {
      variant: 'ghost',
    },
  }
);

export interface IconButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof iconButtonVariants> {
  iconName: string;
  iconSize?: IconProps['size'];
}

const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ className, variant, iconName, iconSize, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(iconButtonVariants({ variant, className }))}
        {...props}
      >
        <Icon name={iconName} size={iconSize} />
      </button>
    );
  }
);
IconButton.displayName = 'IconButton';

export { IconButton };
