import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';

const typeConfig = {
  success: {
    border: 'border-l-olive',
    bg: 'bg-[#E3EDD8]',
    icon: CheckCircle,
    iconColor: 'text-olive',
  },
  error: {
    border: 'border-l-risk',
    bg: 'bg-[#FEE2E2]',
    icon: XCircle,
    iconColor: 'text-risk',
  },
  warning: {
    border: 'border-l-warning-dark',
    bg: 'bg-[#FEF3C7]',
    icon: AlertTriangle,
    iconColor: 'text-warning-dark',
  },
  info: {
    border: 'border-l-cornflower',
    bg: 'bg-[#EBF0FA]',
    icon: Info,
    iconColor: 'text-cornflower',
  },
};

function Toast({ id, type = 'info', message, onClose }) {
  const [isVisible, setIsVisible] = useState(false);

  const config = typeConfig[type] || typeConfig.info;
  const IconComponent = config.icon;

  useEffect(() => {
    const timer = requestAnimationFrame(() => setIsVisible(true));
    return () => cancelAnimationFrame(timer);
  }, []);

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(() => {
      if (onClose) onClose(id);
    }, 200);
  };

  return (
    <div
      role="alert"
      aria-live="polite"
      className={[
        'flex items-start gap-3 rounded-lg shadow-lg px-4 py-3 border-l-4 min-w-[320px] max-w-md',
        config.border,
        config.bg,
        'transition-all duration-200 ease-in-out',
        isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0',
      ].join(' ')}
    >
      <IconComponent size={20} className={`shrink-0 mt-0.5 ${config.iconColor}`} aria-hidden="true" />

      <p className="flex-1 text-sm text-text-primary">{message}</p>

      <button
        type="button"
        onClick={handleClose}
        className="shrink-0 p-0.5 rounded text-muted hover:text-text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cornflower"
        aria-label="Dismiss notification"
      >
        <X size={16} />
      </button>
    </div>
  );
}

export default Toast;
