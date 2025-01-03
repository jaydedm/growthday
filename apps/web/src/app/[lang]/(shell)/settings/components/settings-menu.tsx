'use client';
import { Trans } from '@lingui/macro';
import TabContext from '@mui/lab/TabContext';
import Tab from '@mui/material/Tab';
import { usePathname } from 'next/navigation';
import urlJoin from 'proper-url-join';
import { useCallback, useMemo, useState, SyntheticEvent } from 'react';
import { UserProfilePreview } from '../../profile/components/user-profile-preview';
import { LeftSubNav } from '../../components/left-subnav';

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
    label: <Trans id="settings.menu.referral-program">Ambassador Program</Trans>,
    link: '/referral'
  },
  {
    id: 'teams',
    label: <Trans id="settings.menu.teams">Teams</Trans>,
    link: '/teams'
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

  const [selectedTab, setSelectedTab] = useState(activeTab?.id || 0);

  const handleChange = useCallback((_: SyntheticEvent, newValue: string) => {
    if (newValue) {
      setSelectedTab(newValue);
    }
  }, []);

  return (
    <>
      {!isMobile && <UserProfilePreview />}
      <TabContext value={selectedTab}>
        <LeftSubNav
          variant="scrollable"
          scrollButtons="auto"
          orientation={isMobile ? 'horizontal' : 'vertical'}
          sx={{ pb: isMobile ? 0 : 2 }}
          onChange={handleChange}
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
        </LeftSubNav>
      </TabContext>
    </>
  );
}
