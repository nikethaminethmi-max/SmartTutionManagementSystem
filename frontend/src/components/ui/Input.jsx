import React, { useState, useId } from 'react';
import { Eye, EyeOff } from 'lucide-react';

function Input({
  type = 'text',
  placeholder,
  value,
  onChange,
  error = false,
  disabled = false,
  icon: Icon,
  className = '',
  id: externalId,
  'aria-describedby': ariaDescribedBy,
  ...rest
}) {
  const [showPassword, setShowPassword] = useState(false);
  const generatedId = useId();
  const inputId = externalId || generatedId;

  const isPassword = type === 'password';
  const resolvedType = isPassword && showPassword ? 'text' : type;

  return (
    <div className={`relative w-full ${className}`}>
      {Icon && (
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none" aria-hidden="true">
          <Icon size={18} />
        </span>
      )}

      <input
        id={inputId}
        type={resolvedType}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        disabled={disabled}
        aria-invalid={error || undefined}
        aria-describedby={ariaDescribedBy}
        className={[
          'w-full border rounded-lg px-3 py-2.5 text-sm text-text-primary placeholder:text-muted/60 bg-white',
          'transition-colors duration-200 outline-none',
          'focus:border-cornflower focus:ring-1 focus:ring-cornflower',
          error ? 'border-risk ring-1 ring-risk' : 'border-sage',
          disabled ? 'bg-gray-50 opacity-60 cursor-not-allowed' : '',
          Icon ? 'pl-10' : '',
          isPassword ? 'pr-10' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        {...rest}
      />

      {isPassword && (
        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cornflower rounded"
          aria-label={showPassword ? 'Hide password' : 'Show password'}
          tabIndex={0}
        >
          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      )}
    </div>
  );
}

export default Input;
