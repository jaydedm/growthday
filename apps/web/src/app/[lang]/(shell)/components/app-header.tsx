'use client';

import { useUpsellOffering } from '@/entitlements/hooks/use-upsell-offering';
import dynamic from 'next/dynamic';
import { useLingui } from '@lingui/react';
import { SearchBar } from '../search/components/search-bar';
import Box from '@mui/material/Box';
import { drawerClasses, modalClasses } from '@mui/material';
import ButtonBase from '@mui/material/ButtonBase';
import Stack from '@mui/material/Stack';
import { useState } from 'react';
import AppBar from '@mui/material/AppBar';
import Button from '@mui/material/Button';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Toolbar from '@mui/material/Toolbar';
import MenuIcon from '@mui/icons-material/Menu';
import { GrowthDayLogo } from '@/assets/logos/growthday';
import { useAuthStore } from '@/stores/auth-store-provider';
import { Trans } from '@lingui/macro';
import { LinkList } from './link-list';
import { APP_HEADER_HEIGHT } from './constants';
import { Entitlement } from '@/entitlements/enums';
import {
  useSetCallbackUrlAndRedirect
} from '@/utils/redirect';

const NavbarPopoverMenu = dynamic(
  () => import('./navbar-popover-menu').then((mod) => mod.NavbarPopoverMenu),
  {
    ssr: false
  }
);

export function AppHeader() {
  const authStore = useAuthStore();
  const { i18n } = useLingui();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const isSignedIn = authStore.useTracked.isSignedIn();

  const { showUpsell, isEntitled, isLoading } = useUpsellOffering({
    requiredEntitlements: [Entitlement.MASTERY]
  });

  const handleClick = (element_id: string) => {
    analytics.track('Click', {
      element_id,
      parent_id: 'app-header',
      type: 'BUTTON'
    });
  };

  const redirect = useSetCallbackUrlAndRedirect();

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
        <Toolbar sx={{ height: APP_HEADER_HEIGHT, px: { xs: 1 } }}>
          <Stack width="100%" alignItems="center" spacing={{ xs: 0, sm: 1 }}>
            <IconButton
              data-testid="nav-drawer-toggle"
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
              data-testid="nav-logo"
              href="/"
              aria-label={i18n.t('app-header.aria.home')}
            >
              <GrowthDayLogo
                color="inherit"
                sx={{
                  height: {
                    xs: 24,
                    sm: 28,
                    md: 36
                  },
                  width: {
                    xs: 128,
                    sm: 149,
                    md: 192
                  }
                }}
              />
            </ButtonBase>

            <Box sx={{ flexGrow: 1, display: { xs: 'flex', lg: 'none' } }} />

            <SearchBar
              parent_id="app-header"
              aria-label={i18n.t('app-header.aria.search')}
            />

            <Box sx={{ flexGrow: 1, display: { xs: 'none', lg: 'flex' } }} />

            {isSignedIn ? (
              <>
                <Stack
                  alignItems="center"
                  sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
                >
                  <Button
                    variant="text"
                    id="nav-earn"
                    data-testid="nav-earn"
                    color="inherit"
                    href="/settings/referral"
                    onClick={() => {
                      handleClick('nav-earn');
                    }}
                    aria-label={i18n.t('app-header.referral')}
                    sx={{
                      fontWeight: 600
                    }}
                  >
                    <Trans id="app-header.referral">Promote GrowthDay!</Trans>
                  </Button>

                  {!isEntitled && !isLoading && (
                    <Button
                      id="nav-upgrade"
                      data-testid="nav-upgrade"
                      size="small"
                      variant="neutral"
                      aria-label={i18n.t('app-header.upgrade')}
                      onClick={() => {
                        analytics.track('Click', {
                          element_id: 'nav-upgrade',
                          parent_id: 'app-header',
                          type: 'BUTTON'
                        });
                        showUpsell(true);
                      }}
                      sx={{
                        whiteSpace: 'nowrap',
                        borderRadius: '4px',
                        padding: '4px 8px'
                      }}
                    >
                      <Trans id="app-header.upgrade">Upgrade</Trans>
                    </Button>
                  )}
                </Stack>
              </>
            ) : (
              <Button
                variant="neutral"
                id="nav-sign-up"
                data-testid="nav-sign-up"
                color="inherit"
                href='/sign-up'
                onClick={(e) => {
                  e.preventDefault();
                  redirect('/sign-up');
                  handleClick('nav-sign-up');
                }}
                aria-label={i18n.t('app-header.sign-up')}
              >
                <Trans id="app-header.sign-up">Start free trial</Trans>
              </Button>
            )}
            <NavbarPopoverMenu />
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
          [`.${drawerClasses.paper}`]: { py: 2 }
        }}
        aria-label={i18n.t('app-header.aria.navigation-drawer')}
      >
        <LinkList onClick={() => setDrawerOpen((prev) => !prev)} />
      </Drawer>
    </>
  );
}
