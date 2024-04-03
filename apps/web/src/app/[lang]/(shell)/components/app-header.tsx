'use client';

import { SearchBar } from '@/app/[lang]/(shell)/search/components/search-bar';
import { ColorModeToggle } from '@/components/color-mode-toggle';
import { LanguageSwitcher } from '@/components/language-switcher';
import { ButtonBase, drawerClasses, modalClasses } from '@mui/material';
import Stack from '@mui/material/Stack';
import { useState } from 'react';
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

type AppHeaderProps = {
  colorMode: 'light' | 'dark';
};

export function AppHeader({ colorMode }: AppHeaderProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { isSignedIn, signOut } = useAuthStore();

  return (
    <>
      <AppBar
        id="app-header"
        data-testid="app-header"
        position="sticky"
        color="secondary"
        elevation={0}
        enableColorOnDark
      >
        <Toolbar sx={{ height: 64, px: { xs: 1 } }}>
          <Stack width="100%" alignItems="center">
            <IconButton
              id="nav-drawer-toggle"
              edge="start"
              color="inherit"
              aria-label="menu"
              sx={{
                display: {
                  xs: 'flex',
                  sm: 'none',
                },
              }}
              onClick={() => {
                analytics.track('Click', {
                  element_id: 'nav-drawer-toggle',
                  parent_id: 'app-header',
                  type: 'BUTTON',
                });
                setDrawerOpen((prev) => !prev);
              }}
            >
              <MenuIcon />
            </IconButton>
            <ButtonBase href="/">
              <GrowthDayLogoWithText
                color="inherit"
                sx={{
                  height: {
                    xs: 28,
                    sm: 36,
                  },
                  width: {
                    xs: 149,
                    sm: 192,
                  },
                }}
              />
            </ButtonBase>

            <SearchBar parent_id="app-header" />

            <LanguageSwitcher
              formControlProps={{
                sx: {
                  display: { xs: 'none', sm: 'block' },
                },
              }}
              sx={{
                fontSize: '0.875rem',
              }}
            />

            <ColorModeToggle
              sx={{ display: { xs: 'none', sm: 'block' } }}
              initialColorMode={colorMode}
            />

            {!isSignedIn ? (
              <Button
                variant="text"
                id="nav-sign-in"
                data-testid="nav-sign-in"
                color="inherit"
                href="/sign-in"
                onClick={() => {
                  analytics.track('Click', {
                    element_id: 'nav-sign-in',
                    parent_id: 'app-header',
                    type: 'BUTTON',
                  });
                }}
              >
                <Trans id="app-header.sign-in">Sign In</Trans>
              </Button>
            ) : (
              <Button
                variant="text"
                id="nav-sign-out"
                data-testid="nav-sign-out"
                color="inherit"
                onClick={async () => {
                  analytics.track('Click', {
                    element_id: 'nav-sign-out',
                    parent_id: 'app-header',
                    type: 'BUTTON',
                  });
                  await amplifySignOut();
                  signOut();
                }}
              >
                <Trans id="app-header.sign-out">Sign Out</Trans>
              </Button>
            )}
          </Stack>
        </Toolbar>
      </AppBar>
      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        sx={{
          display: { xs: 'flex', sm: 'none' },
          [`&.${drawerClasses.root}, .${drawerClasses.paper}, .${modalClasses.backdrop}`]:
            { top: 64, height: 'calc(100vh - 64px)' },
          [`.${drawerClasses.paper}`]: { py: 2 },
        }}
      >
        <LinkList onClick={() => setDrawerOpen((prev) => !prev)} />
      </Drawer>
    </>
  );
}
