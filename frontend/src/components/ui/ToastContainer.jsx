import React from 'react';
import Toast from './Toast';
import { useToast } from '../../context/ToastContext';

function ToastContainer() {
  const { toasts, removeToast } = useToast();

  return (
    <div
      aria-label="Notifications"
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none"
    >
      {toasts.map((toast) => (
        <div key={toast.id} className="pointer-events-auto">
          <Toast
            id={toast.id}
            type={toast.type}
            message={toast.message}
            onClose={removeToast}
          />
        </div>
      ))}
    </div>
  );
}

export default ToastContainer;
