'use client';

import { useGetCurrentUserProfile } from '@/app/[lang]/(shell)/profile/api/user-profile/read/client';
import { useCleanPathname } from '@/hooks/use-clean-pathname';
import { useChangeLocale, useCurrentLocale } from '@/i18n';
import { i18nConfig, localeNameMap } from '@/i18n/config';
import { useAppStore } from '@/stores/app-store-provider';
import { useAuthStore } from '@/stores/auth-store-provider';
import { useSetCallbackUrlAndRedirect } from '@/utils/redirect';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import {
  ArrowBackOutlined,
  CheckOutlined,
  KeyboardArrowRightOutlined,
  LogoutOutlined,
  PersonOutlineOutlined,
  TranslateOutlined,
  TuneOutlined
} from '@mui/icons-material';
import CloseOutlined from '@mui/icons-material/CloseOutlined';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import { useColorScheme, useTheme } from '@mui/material';
import AppBar from '@mui/material/AppBar';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Link from '@mui/material/Link';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Menu, { menuClasses } from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { alpha, styled } from '@mui/material/styles';
import { DefaultColorScheme } from '@mui/material/styles/experimental_extendTheme';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import {
  bindPopover,
  bindTrigger,
  PopupState,
  usePopupState
} from 'material-ui-popup-state/hooks';

type SubMenuProps = {
  popupState: PopupState;
};

const StyledMenu = styled(Menu)(({ theme }) => ({
  [theme.breakpoints.down('sm')]: {
    [`& .${menuClasses.paper}`]: {
      transformOrigin: '0px!important',
      left: '0px!important',
      top: '0px!important',
      borderRadius: '0px!important',
      width: '100%!important',
      maxWidth: '100%!important',
      height: '100%!important',
      maxHeight: '100%!important'
    },
    [`& .${menuClasses.list}`]: {
      paddingTop: 0,
      minHeight: '100%'
    }
  }
}));

const StyledAppBar = styled(AppBar)(({ theme }) => ({
  display: 'none',
  marginBottom: 8,
  [theme.breakpoints.down('sm')]: {
    display: 'flex'
  }
}));

const handleClick = (element_id: string) => {
  analytics.track('Click', {
    element_id,
    parent_id: 'app-header',
    type: 'BUTTON'
  });
};

function LanguageMenu({ popupState }: SubMenuProps) {
  const currentLocale = useCurrentLocale();
  const changeLocale = useChangeLocale();
  const { i18n } = useLingui();

  const handleLangChange = (locale: string) => {
    analytics.track('Click', {
      element_id: 'lang-select',
      type: 'BUTTON'
    });
    changeLocale(locale);
    popupState.close();
  };

  const redirect = useSetCallbackUrlAndRedirect();

  return (
    <StyledMenu
      anchorOrigin={{ vertical: 'top', horizontal: 'left' }}
      transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      elevation={2}
      {...bindPopover(popupState)}
    >
      <StyledAppBar color="secondary" position="static">
        <Toolbar>
          <IconButton
            edge="start"
            color="inherit"
            aria-label={i18n.t({
              id: 'user-profile-menu.back',
              message: 'Back'
            })}
            sx={{ mr: 1 }}
            onClick={popupState.close}
          >
            <ArrowBackOutlined />
          </IconButton>
          <Typography variant="h6" color="inherit" component="div">
            <Trans id="user-profile-menu.language">Language</Trans>
          </Typography>
        </Toolbar>
      </StyledAppBar>
      {i18nConfig.locales.map((locale) => (
        <MenuItem
          data-testid={`language-select-${locale}`}
          selected={currentLocale === locale}
          key={locale}
          aria-label={localeNameMap[locale]}
          onClick={() => handleLangChange(locale)}
        >
          <ListItemIcon>
            {currentLocale === locale && <CheckOutlined />}
          </ListItemIcon>
          <ListItemText>{localeNameMap[locale]}</ListItemText>
        </MenuItem>
      ))}
    </StyledMenu>
  );
}

function AppearanceMenu({ popupState }: SubMenuProps) {
  const appStore = useAppStore();
  const { setMode } = useColorScheme();
  const { i18n } = useLingui();

  const colorMode = appStore.useTracked.colorMode();

  const changeColorMode = async (newMode: DefaultColorScheme) => {
    analytics.track('Click', {
      element_id: `color-mode-toggle-${newMode}`,
      type: 'BUTTON'
    });
    setMode(newMode);
    await appStore.set.setServerColorMode(newMode);
    popupState.close();
  };

  return (
    <StyledMenu
      anchorOrigin={{ vertical: 'top', horizontal: 'left' }}
      transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      elevation={2}
      {...bindPopover(popupState)}
    >
      <StyledAppBar color="secondary" position="static">
        <Toolbar>
          <IconButton
            edge="start"
            color="inherit"
            aria-label={i18n.t({
              id: 'user-profile-menu.back',
              message: 'Back'
            })}
            sx={{ mr: 1 }}
            onClick={popupState.close}
          >
            <ArrowBackOutlined />
          </IconButton>
          <Typography variant="h6" color="inherit" component="div">
            <Trans id="user-profile-menu.appearance">Appearance</Trans>
          </Typography>
        </Toolbar>
      </StyledAppBar>
      <MenuItem
        id="color-mode-toggle-light"
        data-testid="color-mode-toggle-light"
        selected={colorMode === 'light'}
        onClick={() => changeColorMode('light')}
        aria-label={i18n.t({
          id: 'user-profile-menu.lightTheme',
          message: 'Light theme'
        })}
      >
        <ListItemIcon>
          {colorMode === 'light' && <CheckOutlined />}
        </ListItemIcon>
        <ListItemText>
          <Trans id="user-profile-menu.lightTheme">Light theme</Trans>
        </ListItemText>
      </MenuItem>
      <MenuItem
        id="color-mode-toggle-dark"
        data-testid="color-mode-toggle-dark"
        selected={colorMode === 'dark'}
        onClick={() => changeColorMode('dark')}
        aria-label={i18n.t({
          id: 'user-profile-menu.darkTheme',
          message: 'Dark theme'
        })}
      >
        <ListItemIcon>{colorMode === 'dark' && <CheckOutlined />}</ListItemIcon>
        <ListItemText>
          <Trans id="user-profile-menu.darkTheme">Dark theme</Trans>
        </ListItemText>
      </MenuItem>
    </StyledMenu>
  );
}

export function NavbarPopoverMenu() {
  const appStore = useAppStore();
  const authStore = useAuthStore();
  const theme = useTheme();
  const locale = useCurrentLocale();
  const popupState = usePopupState({ variant: 'popover' });
  const languagePopupState = usePopupState({
    variant: 'popover',
    parentPopupState: popupState
  });
  const appearancePopupState = usePopupState({
    variant: 'popover',
    parentPopupState: popupState
  });
  const { i18n } = useLingui();
  const isSignedIn = authStore.useTracked.isSignedIn();
  const { data: profile } = useGetCurrentUserProfile();
  const pathname = useCleanPathname();

  const src = profile?.profileImage?.url;

  const isDarkMode = appStore.useTracked.isDarkMode();
  const AppearanceIcon = isDarkMode
    ? DarkModeOutlinedIcon
    : LightModeOutlinedIcon;

  const bgColor =
    theme.palette.mode === 'dark'
      ? theme.palette.grey[500]
      : theme.palette.common.white;

  const selectedLocaleName = localeNameMap[locale];
  const redirect = useSetCallbackUrlAndRedirect();

  return (
    <>
      <IconButton
        data-testid="nav-user-profile-menu"
        size="small"
        aria-label={i18n.t({ id: 'header.avatar.label', message: 'User menu' })}
        {...bindTrigger(popupState)}
      >
        <Avatar
          alt={
            profile?.displayName ??
            i18n.t({
              id: 'app-header.profile-picture',
              message: 'Profile picture'
            })
          }
          src={src ?? undefined}
          sx={{
            width: 36,
            height: 36,
            border: `2px solid ${src ? bgColor : alpha(bgColor, theme.palette.action.focusOpacity)}`,
            backgroundColor: alpha(bgColor, theme.palette.action.focusOpacity)
          }}
        />
      </IconButton>
      <StyledMenu elevation={2} {...bindPopover(popupState)}>
        <StyledAppBar color="secondary" position="static">
          <Toolbar>
            <IconButton
              edge="start"
              color="inherit"
              aria-label={i18n.t({
                id: 'user-profile-menu.close',
                message: 'Close'
              })}
              sx={{ mr: 1 }}
              onClick={popupState.close}
            >
              <CloseOutlined />
            </IconButton>
            <Typography variant="h6" color="inherit" component="div">
              <Trans id="user-profile-menu.account">Account</Trans>
            </Typography>
          </Toolbar>
        </StyledAppBar>
        {isSignedIn ? (
          [
            <MenuItem
              key="nav-user-profile-menu-profile"
              data-testid="nav-user-profile-menu-profile"
              component={Link}
              href="/profile"
              aria-label={i18n.t({
                id: 'user-profile-menu.profile',
                message: 'Profile'
              })}
              onClick={() => {
                handleClick('nav-profile');
                popupState.close();
              }}
            >
              <ListItemIcon>
                <PersonOutlineOutlined />
              </ListItemIcon>
              <ListItemText>
                <Trans id="user-profile-menu.profile">Profile</Trans>
              </ListItemText>
            </MenuItem>,
            <MenuItem
              key="nav-user-profile-menu-settings"
              data-testid="nav-user-profile-menu-settings"
              component={Link}
              href="/settings/membership-and-billing"
              aria-label={i18n.t({
                id: 'user-profile-menu.settings',
                message: 'Settings'
              })}
              onClick={() => {
                handleClick('nav-settings');
                popupState.close();
              }}
            >
              <ListItemIcon>
                <TuneOutlined sx={{ transform: 'rotate(90deg)' }} />
              </ListItemIcon>
              <ListItemText>
                <Trans id="user-profile-menu.settings">Settings</Trans>
              </ListItemText>
            </MenuItem>
          ]
        ) : (
          <MenuItem
            data-testid="nav-user-profile-menu-sign-in"
            component={Link}
            href="/sign-in"
            aria-label={i18n.t({
              id: 'user-profile-menu.signIn',
              message: 'Sign in'
            })}
            onClick={(e) => {
              e.preventDefault();
              redirect('/sign-in');
              handleClick('nav-sign-in');
              popupState.close();
            }}
          >
            <ListItemIcon>
              <PersonOutlineOutlined />
            </ListItemIcon>
            <ListItemText>
              <Trans id="user-profile-menu.signIn">Sign in</Trans>
            </ListItemText>
          </MenuItem>
        )}

        <MenuItem
          data-testid="nav-user-profile-menu-appearance"
          {...bindTrigger(appearancePopupState)}
          aria-label={
            isDarkMode
              ? i18n.t({
                  id: 'user-profile-menu.appearanceDark',
                  message: 'Appearance: Dark'
                })
              : i18n.t({
                  id: 'user-profile-menu.appearanceLight',
                  message: 'Appearance: Light'
                })
          }
        >
          <ListItemIcon>
            <AppearanceIcon />
          </ListItemIcon>
          <ListItemText>
            {isDarkMode ? (
              <Trans id="user-profile-menu.appearanceDark">
                Appearance: Dark
              </Trans>
            ) : (
              <Trans id="user-profile-menu.appearanceLight">
                Appearance: Light
              </Trans>
            )}
          </ListItemText>
          <Typography ml={2} variant="body2" color="text.secondary">
            <KeyboardArrowRightOutlined fontSize="small" />
          </Typography>
        </MenuItem>
        <AppearanceMenu popupState={appearancePopupState} />
        {!pathname.endsWith('/meeting') && (
          <MenuItem
            data-testid="nav-user-profile-menu-language"
            {...bindTrigger(languagePopupState)}
            aria-label={i18n.t({
              id: 'user-profile-menu.languageSelected',
              message: 'Language: {selectedLocaleName}',
              values: { selectedLocaleName }
            })}
          >
            <ListItemIcon>
              <TranslateOutlined />
            </ListItemIcon>
            <ListItemText>
              <Trans id="user-profile-menu.languageSelected">
                Language: {selectedLocaleName}
              </Trans>
            </ListItemText>
            <Typography ml={2} variant="body2" color="text.secondary">
              <KeyboardArrowRightOutlined fontSize="small" />
            </Typography>
          </MenuItem>
        )}
        <LanguageMenu popupState={languagePopupState} />
        {isSignedIn ? (
          [
            <Divider key="divider" />,
            <MenuItem
              key="sign-out-button"
              data-testid="nav-user-profile-menu-sign-out"
              component={Link}
              href="/sign-out"
              aria-label={i18n.t({
                id: 'user-profile-menu.logout',
                message: 'Log out'
              })}
              onClick={(e) => {
                e.preventDefault();
                redirect('/sign-out');
                handleClick('nav-logout');
                popupState.close();
              }}
            >
              <ListItemIcon>
                <LogoutOutlined fontSize="small" />
              </ListItemIcon>
              <ListItemText>
                <Trans id="user-profile-menu.logout">Log out</Trans>
              </ListItemText>
            </MenuItem>
          ]
        ) : (
          <Button
            sx={{
              position: 'absolute',
              bottom: 16,
              left: 16,
              right: 16,
              display: { sm: 'none' }
            }}
            id="nav-user-profile-menu-sign-up"
            data-testid="nav-user-profile-menu-sign-up"
            href="/sign-up"
            aria-label={i18n.t('user-profile-menu.sign-up')}
            onClick={(e) => {
              e.preventDefault();
              redirect('/sign-up');
              handleClick('nav-sign-up');
            }}
          >
            <Trans id="user-profile-menu.sign-up">Start Free Trial</Trans>
          </Button>
        )}
      </StyledMenu>
    </>
  );
}
