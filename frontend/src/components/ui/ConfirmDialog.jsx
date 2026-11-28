import React from 'react';
import { AlertTriangle, Info } from 'lucide-react';
import Modal from './Modal';
import Button from './Button';

const variantConfig = {
  danger: {
    icon: AlertTriangle,
    iconColor: 'text-risk',
    iconBg: 'bg-[#FEE2E2]',
    buttonVariant: 'danger',
  },
  warning: {
    icon: AlertTriangle,
    iconColor: 'text-warning-dark',
    iconBg: 'bg-[#FEF3C7]',
    buttonVariant: 'primary',
  },
  info: {
    icon: Info,
    iconColor: 'text-cornflower',
    iconBg: 'bg-[#EBF0FA]',
    buttonVariant: 'primary',
  },
};

function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed?',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'danger',
}) {
  const config = variantConfig[variant] || variantConfig.danger;
  const IconComponent = config.icon;

  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {cancelText}
          </Button>
          <Button variant={config.buttonVariant} onClick={handleConfirm}>
            {confirmText}
          </Button>
        </>
      }
    >
      <div className="flex flex-col items-center text-center gap-4">
        <div className={`p-3 rounded-full ${config.iconBg}`}>
          <IconComponent size={28} className={config.iconColor} aria-hidden="true" />
        </div>
        <p className="text-sm text-muted leading-relaxed">{message}</p>
      </div>
    </Modal>
  );
}

export default ConfirmDialog;
