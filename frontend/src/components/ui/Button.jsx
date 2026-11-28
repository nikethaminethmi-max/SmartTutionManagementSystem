import React from 'react';
import { Loader2 } from 'lucide-react';

const variantStyles = {
  primary:
    'bg-[#2E5A88] text-white hover:bg-[#254b73] active:bg-[#1e3f5f]',
  secondary:
    'bg-white border border-sage text-text-primary hover:bg-ice active:bg-[#b8cdef]',
  danger:
    'bg-risk text-white hover:bg-red-800 active:bg-red-900',
  ghost:
    'bg-transparent text-text-primary hover:bg-gray-100 active:bg-gray-200',
  link:
    'text-[#2E5A88] underline hover:text-[#254b73] bg-transparent p-0',
};

const sizeStyles = {
  sm: 'text-sm px-3 py-1.5 gap-1.5',
  md: 'text-sm px-4 py-2.5 gap-2',
  lg: 'text-base px-6 py-3 gap-2.5',
};

function Button({
  variant = 'primary',
  size = 'md',
  children,
  disabled = false,
  loading = false,
  icon: Icon,
  className = '',
  type = 'button',
  ...rest
}) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={[
        'inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cornflower focus-visible:ring-offset-2',
        variantStyles[variant] || variantStyles.primary,
        variant !== 'link' ? sizeStyles[size] || sizeStyles.md : sizeStyles[size] || '',
        isDisabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : 'cursor-pointer',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      aria-busy={loading}
      {...rest}
    >
      {loading ? (
        <Loader2 className="animate-spin shrink-0" size={size === 'sm' ? 14 : size === 'lg' ? 20 : 16} aria-hidden="true" />
      ) : Icon ? (
        <Icon className="shrink-0" size={size === 'sm' ? 14 : size === 'lg' ? 20 : 16} aria-hidden="true" />
      ) : null}
      {children}
    </button>
  );
}

export default Button;
