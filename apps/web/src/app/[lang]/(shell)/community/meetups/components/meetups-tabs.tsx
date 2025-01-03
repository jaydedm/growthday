'use client';
import { useCallback, useState, SyntheticEvent } from 'react';
import { Trans } from '@lingui/macro';
import {
  Button,
  Fab,
  Tab,
  Typography,
  useMediaQuery,
  useTheme
} from '@mui/material';
import TabContext from '@mui/lab/TabContext';
import { usePathname } from 'next/navigation';
import urlJoin from 'proper-url-join';
import { useUpsellOffering } from '@/entitlements/hooks/use-upsell-offering';
import { Entitlement } from '@/entitlements/enums';
import { useRouter } from '@/hooks/use-router';
import { CalendarToday } from '@mui/icons-material';
import { LeftSubNav } from '../../../components/left-subnav';

export enum MeetupTabsEnum {
  EXPLORE = 'explore',
  GOING = 'going',
  HOSTING = 'hosting'
}

export function MeetupsTabs() {
  const pathname = usePathname();
  const router = useRouter();
  const activeTab = pathname?.split('/').at(-1) ?? MeetupTabsEnum.EXPLORE;
  const [selectedTab, setSelectedTab] = useState<MeetupTabsEnum>(activeTab as MeetupTabsEnum);
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('lg'));

  const { isEntitled, showUpsell, isLoading } = useUpsellOffering({
    requiredEntitlements: [
      Entitlement.MASTERY,
      Entitlement.PRO,
      Entitlement.STARTER
    ]
  });

  const handleChange = useCallback((_: SyntheticEvent, newValue: MeetupTabsEnum) => {
    if (newValue) {
      setSelectedTab(newValue);
    }
  }, []);

  const handleClickSchedule = useCallback(() => {
    if (isEntitled) {
      router.push(urlJoin('meetups', 'create'));
    } else {
      showUpsell();
    }
  }, [isEntitled, router, showUpsell]);

  return (
    <TabContext value={selectedTab}>
      <LeftSubNav
        orientation={isSmallScreen ? 'horizontal' : 'vertical'}
        centered={isSmallScreen}
        withBackground
        onChange={handleChange}
      >
        <Tab
          value={MeetupTabsEnum.EXPLORE}
          // @ts-ignore
          href={urlJoin('community', 'meetups', MeetupTabsEnum.EXPLORE)}
          label={
            <Typography component="span">
              <Trans id="community.meetups.explore-label">Explore</Trans>
            </Typography>
          }
        />
        <Tab
          value={MeetupTabsEnum.GOING}
          // @ts-ignore
          href={urlJoin('community', 'meetups', MeetupTabsEnum.GOING)}
          label={
            <Typography component="span">
              <Trans id="community.meetups.going-label">Going</Trans>
            </Typography>
          }
        />
        <Tab
          value={MeetupTabsEnum.HOSTING}
          // @ts-ignore
          href={urlJoin('community', 'meetups', MeetupTabsEnum.HOSTING)}
          label={
            <Typography component="span">
              <Trans id="community.meetups.hosting-label">Hosting</Trans>
            </Typography>
          }
        />
      </LeftSubNav>

      {isSmallScreen ? (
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
