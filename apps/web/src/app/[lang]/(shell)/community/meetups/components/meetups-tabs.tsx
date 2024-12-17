'use client';
import { useCallback, useEffect } from 'react';
import { StyledTab, StyledTabs } from '@/components/styled-tab';
import { Trans } from '@lingui/macro';
import {
  Button,
  Card,
  CardContent,
  Fab,
  useMediaQuery,
  useTheme
} from '@mui/material';
import { usePathname } from 'next/navigation';
import urlJoin from 'proper-url-join';
import { useUpsellOffering } from '@/entitlements/hooks/use-upsell-offering';
import { Entitlement } from '@/entitlements/enums';
import { useRouter } from '@/hooks/use-router';
import { CalendarToday } from '@mui/icons-material';

export enum MeetupTabsEnum {
  EXPLORE = 'explore',
  GOING = 'going',
  HOSTING = 'hosting'
}

export function MeetupsTabs() {
  const pathname = usePathname();
  const router = useRouter();
  const activeTab = pathname?.split('/').at(-1) ?? MeetupTabsEnum.EXPLORE;

  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('lg'));

  const { isEntitled, showUpsell, isLoading } = useUpsellOffering({
    requiredEntitlements: [
      Entitlement.MASTERY,
      Entitlement.PRO,
      Entitlement.STARTER
    ]
  });

  const handleClickSchedule = useCallback(() => {
    if (isEntitled) {
      router.push(urlJoin('meetups', 'create'));
    } else {
      showUpsell();
    }
  }, [isEntitled, router, showUpsell]);

  return (
    <>
      <Card sx={{ mb: { xs: 0, lg: 2 } }}>
        <CardContent>
          <StyledTabs
            value={activeTab}
            orientation={isSmallScreen ? 'horizontal' : 'vertical'}
            centered={isSmallScreen}
            sx={{
              width: '100%',
              '.MuiTabs-flexContainer': {
                width: '100%'
              },
              '.MuiButtonBase-root': {
                alignItems: 'flex-start',
                boxShadow: 'none'
              }
            }}
          >
            <StyledTab
              value={MeetupTabsEnum.EXPLORE}
              // @ts-ignore
              href={urlJoin('community', 'meetups', MeetupTabsEnum.EXPLORE)}
              label={
                <Trans id="community.meetups.explore-label">Explore</Trans>
              }
            />
            <StyledTab
              value={MeetupTabsEnum.GOING}
              // @ts-ignore
              href={urlJoin('community', 'meetups', MeetupTabsEnum.GOING)}
              label={<Trans id="community.meetups.going-label">Going</Trans>}
            />
            <StyledTab
              value={MeetupTabsEnum.HOSTING}
              // @ts-ignore
              href={urlJoin('community', 'meetups', MeetupTabsEnum.HOSTING)}
              label={
                <Trans id="community.meetups.hosting-label">Hosting</Trans>
              }
            />
          </StyledTabs>
        </CardContent>
      </Card>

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
        >
          <Trans id="community.meetups.schedule">Schedule</Trans>
        </Button>
      )}

    </>
  );
}
