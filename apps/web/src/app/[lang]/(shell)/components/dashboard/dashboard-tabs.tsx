'use client';

import { useListRecentlyPlayeds } from '@/app/[lang]/(shell)/learn/api/recently-played/list';
import { CarouselSkeleton } from '@/components/carousel/carousel-skeleton';
import { StyledTab, StyledTabList } from '@/components/styled-tab';
import { Trans } from '@lingui/macro';
import TabContext from '@mui/lab/TabContext';
import TabPanel from '@mui/lab/TabPanel';
import dynamic from 'next/dynamic';
import { useState } from 'react';

const BrazeCardsCarousel = dynamic(
  () =>
    import('@/libs/braze/braze-cards-carousel').then(
      (mod) => mod.BrazeCardsCarousel
    ),
  {
    ssr: false,
    loading: () => <CarouselSkeleton />
  }
);

const RecentlyPlayedCarousel = dynamic(
  () =>
    import(
      '@/app/[lang]/(shell)/learn/components/recently-played/recently-played-carousel'
    ).then((mod) => mod.RecentlyPlayedCarousel),
  {
    ssr: false,
    suspense: true,
    loading: () => <CarouselSkeleton />
  }
);

export function DashboardTabs() {
  const [tab, setTab] = useState('recommended');
  const { data: recentlyPlayeds } = useListRecentlyPlayeds();

  return (
    <TabContext value={tab}>
      <StyledTabList onChange={(_event, value) => setTab(value)}>
        <StyledTab
          color="secondary"
          value="recommended"
          label={
            <Trans id="dashboard.recommendedTab">Recommended for you</Trans>
          }
        />
        {(recentlyPlayeds?.length ?? 0) > 0 && (
          <StyledTab
            color="secondary"
            value="continue"
            label={
              <Trans id="dashboard.continueWatchingTab">
                Continue Watching
              </Trans>
            }
          />
        )}
      </StyledTabList>
      <TabPanel value="recommended" sx={{ px: 0, pt: 1 }}>
        <BrazeCardsCarousel cardType="recommended" />
      </TabPanel>
      <TabPanel value="continue" sx={{ px: 0, pt: 1 }}>
        <RecentlyPlayedCarousel />
      </TabPanel>
    </TabContext>
  );
}
