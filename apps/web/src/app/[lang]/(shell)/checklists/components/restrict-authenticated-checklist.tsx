import { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import jsCookie from 'js-cookie';
import { Trans } from '@lingui/macro';
import { authStore } from '@/stores/auth-store';
import { absoluteFill, centeredContent } from '@/utils/styles';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { LockOutlined } from '@mui/icons-material';

type RestrictAuthenticatedChecklistProps = {
  children: ReactNode
}

export function RestrictAuthenticatedChecklist({ children }: RestrictAuthenticatedChecklistProps) {
  const isSignedIn = authStore.useTracked.isSignedIn();
  const pathname = usePathname();
  
  if (isSignedIn) {
    return children;
  }
  
  const handleClick = () => {
    jsCookie.set('redirect-url', window.location.pathname, {
      path: pathname
    });
  };

  return (
    <Box borderRadius="inherit" sx={absoluteFill}>
      {children}
      <Box
        sx={{
          ...absoluteFill,
          ...centeredContent,
          zIndex: 1,
          borderRadius: 'inherit'
        }}
      >
        <Button
          startIcon={<LockOutlined />}
          href="/sign-in"
          onClick={handleClick}
        >
          <Trans id="checklist.restrict-login">Login to create your checklist</Trans>
        </Button>
      </Box>
    </Box>
  )
}
