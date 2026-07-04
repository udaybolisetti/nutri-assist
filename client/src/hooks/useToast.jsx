import { useState, useCallback } from 'react';
import { Alert, Snackbar, Slide } from '@mui/material';

let toastHandler = null;

export const useToast = () => {
  const showToast = useCallback((message, severity = 'info', duration = 4000) => {
    if (toastHandler) toastHandler({ message, severity, duration });
  }, []);

  return {
    success: (msg, dur) => showToast(msg, 'success', dur),
    error: (msg, dur) => showToast(msg, 'error', dur),
    warning: (msg, dur) => showToast(msg, 'warning', dur),
    info: (msg, dur) => showToast(msg, 'info', dur),
  };
};

export const ToastProvider = ({ children }) => {
  const [toast, setToast] = useState({ open: false, message: '', severity: 'info', duration: 4000 });

  toastHandler = ({ message, severity, duration }) => {
    setToast({ open: true, message, severity, duration });
  };

  const handleClose = (_, reason) => {
    if (reason !== 'clickaway') setToast(prev => ({ ...prev, open: false }));
  };

  return (
    <>
      {children}
      <Snackbar
        open={toast.open}
        autoHideDuration={toast.duration}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        TransitionComponent={Slide}
      >
        <Alert onClose={handleClose} severity={toast.severity} variant="filled" sx={{ borderRadius: 3, fontWeight: 600 }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </>
  );
};
