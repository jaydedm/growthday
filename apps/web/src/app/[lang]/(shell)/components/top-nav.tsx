'use client';

import { useState } from 'react';
import Image from 'next/image';
import { signOut as amplifySignOut } from 'aws-amplify/auth';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Toolbar from '@mui/material/Toolbar';
import MenuIcon from '@mui/icons-material/Menu';
import { GrowthDayLogoWithText } from '@/assets/logos/growthday-logo-with-text';
import { useAuthStore } from '@/stores/use-auth-store';
import { Trans } from '@lingui/react';
import { LinkList } from './link-list';
import brendonAI from '@/assets/icons/brendon-ai.svg';

export function TopNav() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { isSignedIn, signOut } = useAuthStore();

  const DrawerList = (
    <Box sx={{ width: 200 }} role="presentation" onClick={() => setDrawerOpen((prev) => !prev)}>
      <LinkList />
    </Box>
  );

  return (
    <>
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
            onClick={() => setDrawerOpen((prev) => !prev)}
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

          <IconButton href="/ai/brendon">
            <Image
              src={brendonAI}
              width={46}
              height={48}
              alt="Brendon AI"
            />
          </IconButton>

          {!isSignedIn ? (
            <Button
              variant="text"
              id="top-nav-sign-in"
              data-testid="top-nav-sign-in"
              color="inherit"
              href="/sign-in"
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
      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        sx={{ marginTop: '60px', display: { sx: 'flex', sm: 'none' } }}
      >
        <Toolbar />
        {DrawerList}
      </Drawer>
    </>
  )
}
