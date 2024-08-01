'use client';
import { Trans } from '@lingui/macro';
import { Tabs } from '@mui/material';
import Tab from '@mui/material/Tab';
import { usePathname } from 'next/navigation';
import urlJoin from 'proper-url-join';
import { useMemo } from 'react';
import { UserProfilePreview } from '@/app/[lang]/(shell)/profile/components/user-profile/user-profile-preview';
import Box from '@mui/material/Box';

/**
 * Represents a list of menu items for the settings menu.
 * Each item includes an id, label, and link.
 */
const menuItems = [
  {
    id: 'membership-and-billing',
    label: (
      <Trans id="settings.menu.membership-and-billing">
        Membership and billing
      </Trans>
    ),
    link: '/membership-and-billing'
  },
  {
    id: 'give-a-gift',
    label: <Trans id="settings.menu.give-a-gift">Give a Gift</Trans>,
    link: '/gift'
  },
  {
    id: 'referral-program',
    label: <Trans id="settings.menu.referral-program">Referral program</Trans>,
    link: '/referral'
  },
  {
    id: 'teams',
    label: <Trans id="settings.menu.teams">Teams</Trans>,
    link: '/teams'
  },
  {
    id: 'notification-preferences',
    label: (
      <Trans id="settings.menu.notification-preferences">
        Notification preferences
      </Trans>
    ),
    link: '/notification-preferences'
  },
  {
    id: 'privacy',
    label: <Trans id="settings.menu.privacy">Privacy</Trans>,
    link: '/privacy'
  },
  {
    id: 'sign-in-and-security',
    label: (
      <Trans id="settings.menu.sign-in-and-security">Sign in & security</Trans>
    ),
    link: '/sign-in-and-security'
  }
];

export type SettingsMenuProps = {
  isMobile?: boolean;
};

/**
 * Displays a settings menu based on the menu items provided.
 */
export function SettingsMenu({ isMobile = false }: SettingsMenuProps) {
  const currentPath = usePathname();

  const activeTab = useMemo(
    () =>
      menuItems.find((item) => currentPath.includes(item.link)) ??
      menuItems.at(0),
    [currentPath]
  );
  return (
    <>
      {!isMobile && <UserProfilePreview />}
      <Tabs
        value={activeTab?.id}
        variant="scrollable"
        scrollButtons="auto"
        orientation={isMobile ? 'horizontal' : 'vertical'}
        sx={{ pb: isMobile ? 0 : 2 }}
      >
        {menuItems.map(({ label, id, link: baseLink }) => {
          const href = urlJoin('settings', baseLink);

          return (
            <Tab
              sx={
                !isMobile
                  ? {
                      padding: `8px 16px`,
                      alignItems: 'flex-start',
                      minHeight: 0,
                      textAlign: 'left'
                    }
                  : {}
              }
              value={id}
              key={id}
              label={label}
              href={href}
            />
          );
        })}
      </Tabs>
    </>
  );
}
