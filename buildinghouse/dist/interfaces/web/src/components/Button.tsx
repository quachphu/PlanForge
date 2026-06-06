import { type ButtonHTMLAttributes, type ReactNode, forwardRef } from 'react';
import { IconLoader2 } from '@tabler/icons-react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  dark?: boolean;
  children?: ReactNode;
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'lg', loading, dark, children, className, style, fullWidth, type = 'button', ...rest },
  ref,
) {
  const sizeClass = size === 'sm' ? 'btn-sm' : size === 'md' ? 'btn-md' : '';
  const variantClass = `btn-${variant}`;
  return (
    <button
      ref={ref}
      type={type}
      data-loading={loading || undefined}
      className={['btn', variantClass, sizeClass, dark ? 'dark' : '', className].filter(Boolean).join(' ')}
      style={{ width: fullWidth ? '100%' : undefined, ...style }}
      {...rest}
    >
      <span className="btn-label">{children}</span>
      <span className="btn-spinner">
        <IconLoader2 className="spin" size={size === 'sm' ? 16 : 18} stroke={2} />
      </span>
    </button>
  );
});
