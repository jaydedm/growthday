'use client';
import { useCleanPathname } from '@/hooks/use-clean-pathname';
import { useCallback, useState, SyntheticEvent } from 'react';
import { Trans } from '@lingui/macro';
import { Button, Fab, Tab } from '@mui/material';
import TabContext from '@mui/lab/TabContext';
import urlJoin from 'proper-url-join';
import { useUpsellOffering } from '@/entitlements/hooks/use-upsell-offering';
import { Entitlement } from '@/entitlements/enums';
import { useRouter } from '@/hooks/use-router';
import { CalendarToday } from '@mui/icons-material';
import { TabNav } from '../../../components/tab-nav';

export enum MeetupTabsEnum {
  EXPLORE = 'explore',
  GOING = 'going',
  HOSTING = 'hosting'
}

export function MeetupsTabs({ isMobile }: { isMobile?: boolean }) {
  const pathname = useCleanPathname();
  const router = useRouter();
  const activeTab = pathname?.split('/').at(-1) ?? MeetupTabsEnum.EXPLORE;
  const [selectedTab, setSelectedTab] = useState<MeetupTabsEnum>(
    activeTab as MeetupTabsEnum
  );

  const { isEntitled, showUpsell, isLoading } = useUpsellOffering({
    requiredEntitlements: [
      Entitlement.MASTERY,
      Entitlement.PRO,
      Entitlement.STARTER
    ]
  });

  const handleChange = useCallback(
    (_: SyntheticEvent, newValue: MeetupTabsEnum) => {
      if (newValue) {
        setSelectedTab(newValue);
      }
    },
    []
  );

  const handleClickSchedule = useCallback(() => {
    if (isEntitled) {
      router.push(urlJoin('meetups', 'create'));
    } else {
      showUpsell();
    }
  }, [isEntitled, router, showUpsell]);

  return (
    <TabContext value={selectedTab}>
      <TabNav withBackground isHorizontal={isMobile} onChange={handleChange}>
        <Tab
          value={MeetupTabsEnum.EXPLORE}
          // @ts-ignore
          href={urlJoin('community', 'meetups', MeetupTabsEnum.EXPLORE)}
          label={<Trans id="community.meetups.explore-label">Explore</Trans>}
        />
        <Tab
          value={MeetupTabsEnum.GOING}
          // @ts-ignore
          href={urlJoin('community', 'meetups', MeetupTabsEnum.GOING)}
          label={<Trans id="community.meetups.going-label">Going</Trans>}
        />
        <Tab
          value={MeetupTabsEnum.HOSTING}
          // @ts-ignore
          href={urlJoin('community', 'meetups', MeetupTabsEnum.HOSTING)}
          label={<Trans id="community.meetups.hosting-label">Hosting</Trans>}
        />
      </TabNav>

      {isMobile ? (
        <Fab
          variant="extended"
          color="primary"
          onClick={handleClickSchedule}
          sx={{ position: 'fixed', bottom: 12, right: 12, zIndex: 1000 }}
          disabled={isLoading}
        >
          <CalendarToday sx={{ mr: 1 }} fontSize={'inherit'} />
          <Trans id="community.meetups.schedule">Schedule</Trans>
        </Fab>
      ) : (
        <Button
          fullWidth
          onClick={handleClickSchedule}
          startIcon={<CalendarToday />}
          disabled={isLoading}
          sx={{ mt: { xs: 0, lg: 2 } }}
        >
          <Trans id="community.meetups.schedule">Schedule</Trans>
        </Button>
      )}
    </TabContext>
  );
}
