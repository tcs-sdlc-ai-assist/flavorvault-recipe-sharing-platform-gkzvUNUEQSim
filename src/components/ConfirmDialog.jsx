import React, { useRef, useEffect } from 'react';
import PropTypes from 'prop-types';
import { Modal } from './ui/Modal.jsx';
import { Button } from './ui/Button.jsx';

/**
 * ConfirmDialog — confirmation modal composing the Modal primitive.
 * Focuses the Cancel button when opened for safe-by-default UX.
 * @param {object} props
 */
export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Delete',
  variant = 'danger',
}) {
  const cancelRef = useRef(null);

  // Focus the cancel button when the dialog opens
  useEffect(() => {
    if (isOpen && cancelRef.current) {
      // Small delay to let Modal's focus trap initialise first
      const timer = setTimeout(() => {
        cancelRef.current?.focus();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      <div className="space-y-6">
        {/* Message */}
        <p className="text-sm text-slate-600 leading-relaxed">{message}</p>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3">
          <Button
            variant="ghost"
            size="md"
            onClick={onClose}
            className="focus:ring-2 focus:ring-slate-400"
            ref={cancelRef}
          >
            Cancel
          </Button>
          <Button
            variant={variant}
            size="md"
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

ConfirmDialog.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onConfirm: PropTypes.func.isRequired,
  title: PropTypes.string.isRequired,
  message: PropTypes.string.isRequired,
  confirmLabel: PropTypes.string,
  variant: PropTypes.string,
};

export default ConfirmDialog;
