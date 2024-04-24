'use client';

import { authStore } from '@/stores/auth-store';
import { absoluteFill, centeredContent } from '@/utils/styles';
import { Trans } from '@lingui/macro';
import { LockOutlined } from '@mui/icons-material';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import jsCookie from 'js-cookie';
import { ReactNode } from 'react';

export type RestrictContentProps = {
  children?: ReactNode;
  fallback?: ReactNode;
  buttonText?: ReactNode;
};

export function RestrictAuthenticated({
  children,
  fallback,
  buttonText,
}: RestrictContentProps) {
  const isSignedIn = authStore.useTracked.isSignedIn();

  if (isSignedIn) {
    return children;
  }

  const handleClick = () => {
    jsCookie.set('redirect-url', window.location.pathname, {
      path: '/',
    });
  };

  return (
    <Box borderRadius="inherit" sx={absoluteFill}>
      <Box
        sx={{
          ...absoluteFill,
          ...centeredContent,
          backgroundColor: 'action.disabled',
          zIndex: 1,
          backdropFilter: 'blur(8px)',
          borderRadius: 'inherit',
        }}
      >
        <Button
          startIcon={<LockOutlined />}
          href="/sign-in"
          onClick={handleClick}
        >
          {buttonText || <Trans id="restrict.login">Login</Trans>}
        </Button>
      </Box>
      {fallback}
    </Box>
  );
}
