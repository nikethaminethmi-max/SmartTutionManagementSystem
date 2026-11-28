import React, { useId } from 'react';
import { ChevronDown } from 'lucide-react';

function Select({
  options = [],
  value,
  onChange,
  placeholder = 'Select an option',
  error = false,
  disabled = false,
  className = '',
  id: externalId,
  'aria-describedby': ariaDescribedBy,
  ...rest
}) {
  const generatedId = useId();
  const selectId = externalId || generatedId;

  return (
    <div className={`relative w-full ${className}`}>
      <select
        id={selectId}
        value={value}
        onChange={onChange}
        disabled={disabled}
        aria-invalid={error || undefined}
        aria-describedby={ariaDescribedBy}
        className={[
          'w-full appearance-none border rounded-lg px-3 py-2.5 pr-10 text-sm bg-white',
          'transition-colors duration-200 outline-none cursor-pointer',
          'focus:border-cornflower focus:ring-1 focus:ring-cornflower',
          error ? 'border-risk ring-1 ring-risk' : 'border-sage',
          disabled ? 'bg-gray-50 opacity-60 cursor-not-allowed' : '',
          value ? 'text-text-primary' : 'text-muted/60',
        ]
          .filter(Boolean)
          .join(' ')}
        {...rest}
      >
        {placeholder && (
          <option value="" disabled className="text-muted/60">
            {placeholder}
          </option>
        )}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="text-text-primary">
            {opt.label}
          </option>
        ))}
      </select>

      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none" aria-hidden="true">
        <ChevronDown size={18} />
      </span>
    </div>
  );
}

export default Select;
