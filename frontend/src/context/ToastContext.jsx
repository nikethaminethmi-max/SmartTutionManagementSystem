import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
} from 'react';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';
import { cn } from '../utils/helpers';

const ToastContext = createContext(null);

let toastCounter = 0;

const TOAST_CONFIG = {
  success: {
    icon: CheckCircle,
    borderClass: 'border-l-olive',
    iconClass: 'text-olive',
    label: 'Success',
  },
  error: {
    icon: XCircle,
    borderClass: 'border-l-risk',
    iconClass: 'text-risk',
    label: 'Error',
  },
  warning: {
    icon: AlertTriangle,
    borderClass: 'border-l-warning',
    iconClass: 'text-warning',
    label: 'Warning',
  },
  info: {
    icon: Info,
    borderClass: 'border-l-cornflower',
    iconClass: 'text-cornflower',
    label: 'Information',
  },
};

function ToastItem({ toast, onRemove }) {
  const config = TOAST_CONFIG[toast.type] || TOAST_CONFIG.info;
  const Icon = config.icon;

  return (
    <div
      role="alert"
      aria-live="assertive"
      aria-label={`${config.label}: ${toast.message}`}
      className={cn(
        'flex items-start gap-3 w-80 max-w-full p-4 bg-white rounded-card shadow-lg border-l-4',
        config.borderClass,
        'animate-slide-in-right'
      )}
    >
      <Icon
        className={cn('w-5 h-5 flex-shrink-0 mt-0.5', config.iconClass)}
        aria-hidden="true"
      />
      <p className="flex-1 text-sm text-text-primary leading-snug">
        {toast.message}
      </p>
      <button
        onClick={() => onRemove(toast.id)}
        className="flex-shrink-0 p-0.5 rounded-md text-text-muted hover:text-text-primary hover:bg-gray-100 transition-colors"
        aria-label="Dismiss notification"
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
}

function ToastContainer({ toasts, onRemove }) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-label="Notifications"
      className="fixed bottom-4 right-4 z-[9999] flex flex-col-reverse gap-2 pointer-events-none"
    >
      {toasts.map((toast) => (
        <div key={toast.id} className="pointer-events-auto">
          <ToastItem toast={toast} onRemove={onRemove} />
        </div>
      ))}
    </div>
  );
}

/**
 * Provides toast notification state and actions to the component tree.
 */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
  }, []);

  const addToast = useCallback(
    (type, message, duration = 4000) => {
      const id = `toast-${++toastCounter}`;
      const toast = { id, type, message, duration };
      setToasts((prev) => [...prev, toast]);

      if (duration > 0) {
        const timer = setTimeout(() => {
          removeToast(id);
        }, duration);
        timersRef.current.set(id, timer);
      }

      return id;
    },
    [removeToast]
  );

  useEffect(() => {
    const currentTimers = timersRef.current;
    return () => {
      currentTimers.forEach((timer) => clearTimeout(timer));
      currentTimers.clear();
    };
  }, []);

  const value = { addToast, removeToast };

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </ToastContext.Provider>
  );
}

/**
 * Hook to access the toast notification context.
 * Must be used within a ToastProvider.
 * @returns {{ addToast: (type: 'success'|'error'|'info'|'warning', message: string, duration?: number) => string, removeToast: (id: string) => void }}
 */
export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}

export default ToastContext;
