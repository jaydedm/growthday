'use client';

import Alert from '@mui/material/Alert';
import IconButton from '@mui/material/IconButton';
import Snackbar from '@mui/material/Snackbar';
import CloseIcon from '@mui/icons-material/Close';
import { snackbarStore } from '@/stores/snackbar-store';
import { SyntheticEvent } from 'react';

export default function AppSnackbar() {
  const isOpen = snackbarStore.useTracked.isOpen();
  const severity = snackbarStore.useTracked.severity();
  const message = snackbarStore.useTracked.message();

  const handleClose = (event: SyntheticEvent | Event, reason?: string) => {
    if (reason === 'clickaway') {
      return;
    }
    snackbarStore.set.close();
  };

  const action = (
    <>
      <IconButton
        size="small"
        aria-label="close"
        color="inherit"
        onClick={handleClose}
      >
        <CloseIcon fontSize="small" />
      </IconButton>
    </>
  );

  return (
    <Snackbar
      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      open={isOpen}
      autoHideDuration={3000}
      onClose={handleClose}
      message={message}
      action={action}
    >
      <Alert
        data-testid="alert"
        onClose={handleClose}
        severity={severity}
        variant="filled"
        sx={{ width: '100%' }}
      >
        {message}
      </Alert>
    </Snackbar>
  );
}
