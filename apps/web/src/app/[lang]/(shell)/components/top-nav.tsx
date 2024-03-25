'use client';

import { signOut as amplifySignOut } from 'aws-amplify/auth';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import MenuIcon from '@mui/icons-material/Menu';
import { GrowthDayLogoWithText } from '@/assets/logos/growthday-logo-with-text';
import { useAuthStore } from '@/stores/use-auth-store';
import { useRouter } from 'next/navigation';
import { Trans } from '@lingui/react';

export function TopNav() {
  const router = useRouter();
  const { isSignedIn, signOut } = useAuthStore();

  return (
    <Box>
      <AppBar
        id="top-nav"
        data-testid="top-nav"
        position="sticky"
        color="secondary"
        elevation={0}
      >
        <Toolbar>
          <IconButton
            size="large"
            edge="start"
            color="inherit"
            aria-label="menu"
            sx={{
              display: {
                xs: 'flex',
                sm: 'none'
              }
            }}
          >
            <MenuIcon />
          </IconButton>
          <GrowthDayLogoWithText
            sx={{
              color: 'inherit',
              ml: {
                xs: '-10px',
                sm: '10px'
              },
              height: {
                xs: 30,
                sm: 'auto'
              }
            }}
          />
          <Box sx={{ flexGrow: 1 }} />
          {!isSignedIn ? (
            <Button
              variant="text"
              id="top-nav-sign-in"
              data-testid="top-nav-sign-in"
              color="inherit"
              onClick={() => router.push('/sign-in')}
            >
              <Trans id="top-nav.sign-in">
                Sign In
              </Trans>
            </Button>
          ) : (
            <Button
              variant="text"
              id="top-nav-sign-out"
              data-testid="top-nav-sign-out"
              color="inherit"
              onClick={async () => {
                await amplifySignOut();
                signOut();
              }}
            >
              <Trans id="top-nav.sign-out">
                Sign Out
              </Trans>
            </Button>
          )}
        </Toolbar>
      </AppBar>
    </Box>
  )
}
