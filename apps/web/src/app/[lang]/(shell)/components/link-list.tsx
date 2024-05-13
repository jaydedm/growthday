'use client';

import { listItemButtonClasses, SvgIconProps } from '@mui/material';
import { usePathname } from 'next/navigation';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import List, { ListProps } from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import { HomeIcon } from '@/assets/icons/menu/home-icon';
import { JournalIcon } from '@/assets/icons/menu/journal-icon';
import { LifeScoresIcon } from '@/assets/icons/menu/life-scores-icon';
import { PlanIcon } from '@/assets/icons/menu/plan-icon';
import { ChallengesIcon } from '@/assets/icons/menu/challenges-icon';
import { LearnIcon } from '@/assets/icons/menu/learn-icon';
import { CommunityIcon } from '@/assets/icons/menu/community-icon';
import { FeedbackIcon } from '@/assets/icons/menu/feedback-icon';
import { SettingsIcon } from '@/assets/icons/menu/settings-icon';
import { NotificationIcon } from '@/assets/icons/menu/notification-icon';
import { ComponentType, Fragment, ReactElement, useCallback } from 'react';

type MenuItem = {
  id: string;
  href: string;
  title: ReactElement;
  Icon: ComponentType<SvgIconProps>;
  divider?: boolean;
};

const topMenuItems: MenuItem[] = [
  {
    id: 'nav-home',
    href: '/',
    Icon: HomeIcon,
    title: <Trans id="left-nav.home">Home</Trans>,
  },
  {
    id: 'nav-journal',
    href: '/journal',
    Icon: JournalIcon,
    title: <Trans id="left-nav.journal">Journal</Trans>,
  },
  {
    id: 'nav-life-scores',
    href: '/life-scores',
    Icon: LifeScoresIcon,
    title: <Trans id="left-nav.life-scores">Life Scores</Trans>,
  },
  {
    id: 'nav-plan',
    href: '/plans',
    Icon: PlanIcon,
    title: <Trans id="left-nav.plan">Plan</Trans>,
  },
  {
    id: 'nav-challenges',
    href: '/challenges',
    Icon: ChallengesIcon,
    title: <Trans id="left-nav.challenges">Challenges</Trans>,
  },
  {
    id: 'nav-learn',
    href: '/learn',
    Icon: LearnIcon,
    title: <Trans id="left-nav.learn">Learn</Trans>,
  },
  {
    id: 'nav-community',
    href: '/community',
    Icon: CommunityIcon,
    title: <Trans id="left-nav.community">Community</Trans>,
  },
];
const bottomMenuItems: MenuItem[] = [
  {
    id: 'nav-feedback',
    href: '/feedback',
    Icon: FeedbackIcon,
    title: <Trans id="left-nav.feedback">Feedback</Trans>,
  },
  {
    id: 'nav-settings',
    href: '/settings',
    Icon: SettingsIcon,
    title: <Trans id="left-nav.settings">Settings</Trans>,
    divider: true,
  },
  {
    id: 'nav-notifications',
    href: '/notifications',
    Icon: NotificationIcon,
    title: <Trans id="left-nav.notifications">Notifications</Trans>,
  },
];

export function LinkList(props: ListProps) {
  const pathname = usePathname();

  const renderMenuItem = useCallback(
    ({ Icon, id, href, title, divider }: MenuItem) => {
      const selected =
        href === '/' ? pathname === href : pathname.startsWith(href);
      const color = selected ? 'secondary' : undefined;
      return (
        <Fragment key={id}>
          <ListItem sx={{ px: 1.5, py: 0.25 }}>
            <ListItemButton
              id={id}
              selected={selected}
              href={href}
              sx={{
                borderRadius: 1,
                px: 1.5,
                [`&.${listItemButtonClasses.selected}, &.${listItemButtonClasses.selected}:hover, &:hover`]:
                  {
                    backgroundColor:
                      'rgba(var(--mui-palette-secondary-mainChannel) / var(--mui-palette-action-selectedOpacity))',
                  },
              }}
              onClick={() => {
                analytics.track('Click', {
                  element_id: id,
                  parent_id: 'left-nav',
                  type: 'BUTTON',
                });
              }}
            >
              <ListItemIcon>
                <Icon color={color} />
              </ListItemIcon>
              <ListItemText
                primaryTypographyProps={{
                  color,
                  sx: {
                    wordBreak: 'break-all',
                  },
                }}
                primary={title}
              />
            </ListItemButton>
          </ListItem>
          {divider && <Divider sx={{ my: 1 }} />}
        </Fragment>
      );
    },
    [pathname]
  );

  return (
    <List
      disablePadding
      {...props}
      sx={{
        width: 200,
        minHeight: '100%',
        display: 'flex',
        flexDirection: 'column',
        ...props.sx,
      }}
    >
      {topMenuItems.map(renderMenuItem)}
      <Box sx={{ flexGrow: 1 }} />
      {bottomMenuItems.map(renderMenuItem)}
    </List>
  );
}
