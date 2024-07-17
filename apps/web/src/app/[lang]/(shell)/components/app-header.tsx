'use client';

import { useLingui } from '@lingui/react';
import { SearchBar } from '@/app/[lang]/(shell)/search/components/search-bar';
import { ColorModeToggle } from '@/components/color-mode-toggle';
import { LanguageSwitcher } from '@/components/language-switcher';
import { styled, Theme } from '@mui/material/styles';
import { drawerClasses, modalClasses } from '@mui/material';
import ButtonBase from '@mui/material/ButtonBase';
import Stack from '@mui/material/Stack';
import jsCookie from 'js-cookie';
import { useState } from 'react';
import AppBar from '@mui/material/AppBar';
import Button from '@mui/material/Button';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Toolbar from '@mui/material/Toolbar';
import MenuIcon from '@mui/icons-material/Menu';
import { GrowthDayLogo } from '@/assets/logos/growthday';
import { authStore } from '@/stores/auth-store';
import { Trans } from '@lingui/react';
import { LinkList } from './link-list';

const GrowthdayAppBar = styled(AppBar)(({ theme }: { theme: Theme }) => ({
  backgroundColor:
    theme.palette.mode === 'light'
      ? theme.palette.secondary.main
      : theme.palette.secondary.dark
}));

export function AppHeader() {
  const { i18n } = useLingui();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const isSignedIn = authStore.useTracked.isSignedIn();

  const handleClick = (element_id: string) => {
    jsCookie.set('redirect-url', window.location.pathname, {
      path: '/'
    });
    analytics.track('Click', {
      element_id,
      parent_id: 'app-header',
      type: 'BUTTON'
    });
  };

  return (
    <>
      <GrowthdayAppBar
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
              aria-label={i18n.t('app-header.aria.menu')}
              sx={{
                display: {
                  xs: 'flex',
                  sm: 'none'
                }
              }}
              onClick={() => {
                analytics.track('Click', {
                  element_id: 'nav-drawer-toggle',
                  parent_id: 'app-header',
                  type: 'BUTTON'
                });
                setDrawerOpen((prev) => !prev);
              }}
            >
              <MenuIcon />
            </IconButton>
            <ButtonBase
              data-testid="app-header-logo-button"
              href="/"
              aria-label={i18n.t('app-header.aria.home')}
            >
              <GrowthDayLogo
                color="inherit"
                sx={{
                  height: {
                    xs: 28,
                    sm: 36
                  },
                  width: {
                    xs: 149,
                    sm: 192
                  }
                }}
              />
            </ButtonBase>

            <SearchBar
              parent_id="app-header"
              aria-label={i18n.t('app-header.aria.search')}
            />

            <LanguageSwitcher
              formControlProps={{
                sx: {
                  display: { xs: 'none', sm: 'block' }
                },
                'aria-label': i18n.t('app-header.aria.language-switcher')
              }}
              sx={{
                fontSize: '0.875rem'
              }}
            />

            <ColorModeToggle
              sx={{ display: { xs: 'none', sm: 'block' } }}
              aria-label={i18n.t('app-header.aria.color-mode-toggle')}
            />

            <Button
              variant="text"
              id="nav-notes"
              data-testid="nav-notes"
              color="inherit"
              href="/notes"
              onClick={() => {
                handleClick('nav-notes');
              }}
              aria-label={i18n.t('app-header.notes')}
            >
              <Trans id="app-header.notes">Notes</Trans>
            </Button>

            {!isSignedIn ? (
              <Button
                variant="text"
                id="nav-sign-in"
                data-testid="nav-sign-in"
                color="inherit"
                href="/sign-in"
                onClick={() => {
                  handleClick('nav-sign-in');
                }}
                aria-label={i18n.t('app-header.sign-in')}
              >
                <Trans id="app-header.sign-in">Sign In</Trans>
              </Button>
            ) : (
              <Button
                variant="text"
                id="nav-sign-out"
                data-testid="nav-sign-out"
                color="inherit"
                href="/sign-out"
                onClick={() => {
                  handleClick('nav-sign-out');
                }}
                aria-label={i18n.t('app-header.sign-out')}
              >
                <Trans id="app-header.sign-out">Sign Out</Trans>
              </Button>
            )}
          </Stack>
        </Toolbar>
      </GrowthdayAppBar>
      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        sx={{
          display: { xs: 'flex', sm: 'none' },
          [`&.${drawerClasses.root}, .${drawerClasses.paper}, .${modalClasses.backdrop}`]:
            { top: 64, height: 'calc(100vh - 64px)' },
          [`.${drawerClasses.paper}`]: { py: 2 }
        }}
        aria-label={i18n.t('app-header.aria.navigation-drawer')}
      >
        <LinkList onClick={() => setDrawerOpen((prev) => !prev)} />
      </Drawer>
    </>
  );
}
