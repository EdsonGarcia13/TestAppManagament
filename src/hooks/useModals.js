import { useState, useCallback } from 'react';

export const useModals = () => {
  const [confirmationModal, setConfirmationModal] = useState({ isOpen: false, message: '', onConfirm: null });
  const [successModal, setSuccessModal] = useState({ isOpen: false, message: '' });
  const [scrollToId, setScrollToId] = useState(null);

  const openConfirmationModal = useCallback((message, onConfirm) => {
    setConfirmationModal({ isOpen: true, message, onConfirm });
  }, []);

  const closeConfirmationModal = useCallback(() => {
    setConfirmationModal({ isOpen: false, message: '', onConfirm: null });
  }, []);

  const openSuccessModal = useCallback((message) => {
    setSuccessModal({ isOpen: true, message });
  }, []);

  const closeSuccessModal = useCallback(() => {
    setSuccessModal({ isOpen: false, message: '' });
  }, []);

  const triggerScrollToId = useCallback((id) => {
    setScrollToId(id);
  }, []);

  return {
    confirmationModal,
    openConfirmationModal,
    closeConfirmationModal,
    successModal,
    openSuccessModal,
    closeSuccessModal,
    scrollToId,
    triggerScrollToId,
  };
};