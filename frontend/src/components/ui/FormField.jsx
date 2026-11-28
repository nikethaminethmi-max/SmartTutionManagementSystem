import React, { useId } from 'react';
import { AlertCircle } from 'lucide-react';

function FormField({
  label,
  error,
  required = false,
  children,
  htmlFor: externalHtmlFor,
  helpText,
}) {
  const generatedId = useId();
  const fieldId = externalHtmlFor || generatedId;
  const errorId = `${fieldId}-error`;
  const helpId = `${fieldId}-help`;

  const describedByParts = [];
  if (error) describedByParts.push(errorId);
  if (helpText) describedByParts.push(helpId);
  const describedBy = describedByParts.length > 0 ? describedByParts.join(' ') : undefined;

  const enhancedChildren = React.Children.map(children, (child) => {
    if (!React.isValidElement(child)) return child;
    return React.cloneElement(child, {
      id: fieldId,
      'aria-describedby': describedBy,
      error: !!error,
    });
  });

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={fieldId} className="text-sm font-medium text-text-primary">
          {label}
          {required && (
            <span className="text-risk ml-0.5" aria-hidden="true">
              *
            </span>
          )}
          {required && <span className="sr-only"> (required)</span>}
        </label>
      )}

      {enhancedChildren}

      {error && (
        <p id={errorId} role="alert" className="flex items-center gap-1 text-sm text-risk">
          <AlertCircle size={14} className="shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}

      {helpText && !error && (
        <p id={helpId} className="text-sm text-muted">
          {helpText}
        </p>
      )}
    </div>
  );
}

export default FormField;
