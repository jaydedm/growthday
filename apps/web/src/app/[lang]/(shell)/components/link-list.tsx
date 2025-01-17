'use client';

import { FeedbackIcon } from '@/assets/icons/menu/feedback-icon';
import { HomeIcon } from '@/assets/icons/menu/home-icon';
import { JournalIcon } from '@/assets/icons/menu/journal-icon';
import { LearnIcon } from '@/assets/icons/menu/learn-icon';
import { CommunityIcon } from '@/assets/icons/menu/community-icon';
import { LifeScoresIcon } from '@/assets/icons/menu/life-scores-icon';
import { entitlementsStore } from '@/entitlements/store/entitlement-store';
import BugReportOutlinedIcon from '@mui/icons-material/BugReportOutlined';
import { NoteIcon } from '@/assets/icons/menu/note-icon';
import { PlanIcon } from '@/assets/icons/menu/plan-icon';
import { SettingsIcon } from '@/assets/icons/menu/settings-icon';
import { getPathLocale } from '@/i18n/utils/get-path-locale';
import { useAppStore } from '@/stores/app-store-provider';
import { useAuthStore } from '@/stores/auth-store-provider';
import { isUserDev } from '@/utils/acl';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import { listItemButtonClasses, SvgIconProps } from '@mui/material';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import List, { ListProps } from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import { usePathname } from 'next/navigation';
import {
  ComponentType,
  Fragment,
  MouseEvent,
  ReactElement,
  useCallback
} from 'react';
import { StyledTooltip } from './styled-tooltip';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';

type MenuItem = {
  id: string;
  href?: string;
  onClick?: (event: MouseEvent<HTMLDivElement, globalThis.MouseEvent>) => void;
  title: ReactElement;
  Icon: ComponentType<SvgIconProps>;
  divider?: boolean;
  ariaLabel: string;
};

export function LinkList(props: ListProps) {
  const appStore = useAppStore();
  const pathname = usePathname();
  const { i18n } = useLingui();
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.only('sm'));

  const authStore = useAuthStore();
  const user = authStore.useTracked.user();
  const isDev = isUserDev(user);

  const topMenuItems: MenuItem[] = [
    {
      id: 'nav-home',
      href: '/',
      Icon: HomeIcon,
      title: <Trans id="left-nav.home">Home</Trans>,
      ariaLabel: i18n.t('left-nav.home')
    },
    {
      id: 'nav-learn',
      href: '/learn',
      Icon: LearnIcon,
      title: <Trans id="left-nav.learn">Learn</Trans>,
      ariaLabel: i18n.t('left-nav.learn')
    },
    {
      id: 'nav-journal',
      href: '/journal',
      Icon: JournalIcon,
      title: <Trans id="left-nav.journal">Journal</Trans>,
      ariaLabel: i18n.t('left-nav.journal')
    },
    {
      id: 'nav-community',
      href: '/community',
      Icon: CommunityIcon,
      title: <Trans id="left-nav.community">Community</Trans>,
      ariaLabel: i18n.t('left-nav.community')
    },
    {
      id: 'nav-life-scores',
      href: '/life-scores',
      Icon: LifeScoresIcon,
      title: <Trans id="left-nav.life-scores">Life Scores</Trans>,
      ariaLabel: i18n.t('left-nav.life-scores')
    },
    {
      id: 'nav-checklists',
      href: '/checklists',
      Icon: PlanIcon,
      title: <Trans id="left-nav.checklists">Checklists</Trans>,
      ariaLabel: i18n.t('left-nav.checklists')
    },
    {
      id: 'nav-notes',
      href: '/notes',
      Icon: NoteIcon,
      title: <Trans id="left-nav.notes">Notes</Trans>,
      ariaLabel: i18n.t('left-nav.notes')
    }
  ];

  const bottomMenuItems: MenuItem[] = [
    ...(isDev
      ? [
        {
          id: 'nav-devtools',
          Icon: BugReportOutlinedIcon,
          title: <Trans id="left-nav.dev-tools">DevTools</Trans>,
          ariaLabel: i18n.t('left-nav.dev-tools'),
          onClick: () => entitlementsStore.set.devOpen(true)
        }
      ]
      : []),
    {
      id: 'nav-feedback',
      Icon: FeedbackIcon,
      title: <Trans id="left-nav.feedback">Feedback</Trans>,
      ariaLabel: i18n.t('left-nav.feedback'),
      onClick: () => appStore.set.feedbackOpen(true)
    },
    {
      id: 'nav-settings',
      href: '/settings/membership-and-billing',
      Icon: SettingsIcon,
      title: <Trans id="left-nav.settings">Settings</Trans>,
      ariaLabel: i18n.t('left-nav.settings')
    }
  ];

  const renderMenuItem = useCallback(
    ({ Icon, id, href, title, divider, ariaLabel, onClick }: MenuItem) => {
      const pathLocale = getPathLocale(pathname);
      const pathnameWithoutLocale =
        (pathLocale ? pathname.replace(`/${pathLocale}`, '') : pathname) || '/';

      const selected =
        !!href &&
        (href === '/'
          ? pathnameWithoutLocale === href
          : pathnameWithoutLocale.startsWith(href));

      const color = selected ? 'secondary' : undefined;
      return (
        <Fragment key={id}>
          <ListItem sx={{ px: 1.5, py: 0.25 }}>
            {isSmallScreen ? (
              <StyledTooltip title={ariaLabel} placement="right" arrow>
                <ListItemButton
                  id={id}
                  selected={selected}
                  {...(href ? { href } : {})}
                  sx={{
                    borderRadius: 1,
                    px: 1.5,
                    [`&.${listItemButtonClasses.selected}`]: {
                      backgroundColor:
                        'rgba(var(--mui-palette-secondary-mainChannel) / var(--mui-palette-action-selectedOpacity))'
                    },
                    [`&, &.${listItemButtonClasses.selected}`]: {
                      '&:hover': {
                        backgroundColor:
                          'rgba(var(--mui-palette-secondary-mainChannel) / var(--mui-palette-action-hoverOpacity))'
                      },
                      '&:focus': {
                        backgroundColor:
                          'rgba(var(--mui-palette-secondary-mainChannel) / var(--mui-palette-action-focusOpacity))'
                      }
                    }
                  }}
                  onClick={(event) => {
                    analytics.track('Click', {
                      element_id: id,
                      parent_id: 'left-nav',
                      type: 'BUTTON'
                    });
                    onClick?.(event);
                  }}
                  aria-label={ariaLabel}
                >
                  <ListItemIcon>
                    <Icon color={color} aria-hidden="true" />
                  </ListItemIcon>
                  <ListItemText
                    primaryTypographyProps={{
                      color,
                      sx: {
                        wordBreak: 'break-all'
                      }
                    }}
                    primary={title}
                    sx={{
                      display: {
                        xs: 'none',
                        md: 'block'
                      }
                    }}
                  />
                </ListItemButton>
              </StyledTooltip>
            ) : (
              <ListItemButton
                id={id}
                selected={selected}
                {...(href ? { href } : {})}
                sx={{
                  borderRadius: 1,
                  px: 1.5,
                  [`&.${listItemButtonClasses.selected}`]: {
                    backgroundColor:
                      'rgba(var(--mui-palette-secondary-mainChannel) / var(--mui-palette-action-selectedOpacity))'
                  },
                  [`&, &.${listItemButtonClasses.selected}`]: {
                    '&:hover': {
                      backgroundColor:
                        'rgba(var(--mui-palette-secondary-mainChannel) / var(--mui-palette-action-hoverOpacity))'
                    },
                    '&:focus': {
                      backgroundColor:
                        'rgba(var(--mui-palette-secondary-mainChannel) / var(--mui-palette-action-focusOpacity))'
                    }
                  }
                }}
                onClick={(event) => {
                  analytics.track('Click', {
                    element_id: id,
                    parent_id: 'left-nav',
                    type: 'BUTTON'
                  });
                  onClick?.(event);
                }}
                aria-label={ariaLabel}
              >
                <ListItemIcon>
                  <Icon color={color} aria-hidden="true" />
                </ListItemIcon>
                <ListItemText
                  primaryTypographyProps={{
                    color,
                    sx: {
                      wordBreak: 'break-all'
                    }
                  }}
                  primary={title}
                  sx={{
                    display: {
                      xs: 'none',
                      md: 'block'
                    }
                  }}
                />
              </ListItemButton>
            )}
          </ListItem>

          {divider && <Divider component="li" role="listitem" sx={{ my: 1 }} />}
        </Fragment>
      );
    },
    [pathname, isSmallScreen]
  );

  return (
    <List
      disablePadding
      {...props}
      sx={{
        width: {
          xs: 70,
          md: 200
        },
        minHeight: '100%',
        display: 'flex',
        flexDirection: 'column',
        ...props.sx
      }}
    >
      {topMenuItems.map(renderMenuItem)}
      <Box component="li" sx={{ flexGrow: 1 }} />
      {bottomMenuItems.map(renderMenuItem)}
    </List>
  );
}
