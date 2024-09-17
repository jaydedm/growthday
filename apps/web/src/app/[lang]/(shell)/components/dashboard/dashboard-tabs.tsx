'use client';

import { useListRecentlyPlayeds } from '@/app/[lang]/(shell)/learn/api/recently-played/list';
import { RecentlyPlayedCarousel } from '@/app/[lang]/(shell)/learn/components/recently-played/recently-played-carousel';
import { StyledTab, StyledTabList } from '@/components/styled-tab';
import { BrazeCardsCarousel } from '@/libs/braze/braze-cards-carousel';
import { Trans } from '@lingui/macro';
import TabContext from '@mui/lab/TabContext';
import TabPanel from '@mui/lab/TabPanel';
import { useState } from 'react';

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
        <RecentlyPlayedCarousel items={recentlyPlayeds} />
      </TabPanel>
    </TabContext>
  );
}
