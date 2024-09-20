import { LeaderboardTabs } from './components/leaderboard-tabs';
import { PageLayout } from '@/components/layouts/page-layout';
import { getI18nServer } from '@/i18n/server';
import { LayoutProps } from '@/types';
import { Trans } from '@lingui/macro';
import ChevronLeftOutlined from '@mui/icons-material/ChevronLeftOutlined';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import { ReactNode } from 'react';

export default async function LeaderboardLayout({
  params,
  children
}: LayoutProps) {
  await getI18nServer(params.lang);
  return (
    <PageLayout
      PageTitleProps={{
        title: (
          <>
            <IconButton
              href="/"
              size="small"
              sx={{ ml: -1, mt: -0.25, mr: 1, p: 0 }}
            >
              <ChevronLeftOutlined fontSize="large" />
            </IconButton>
            <Trans id="leaderboard.title">Monthly Leaderboard</Trans>
          </>
        )
      }}
    >
      <Paper>
        <LeaderboardTabs />
        {children}
      </Paper>
    </PageLayout>
  );
}
