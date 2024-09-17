import { FireIcon } from '@/assets/icons/dashboard/fire-icon';
import { GrowthCoinIcon } from '@/assets/icons/growth-coins/growth-coin';
import { Trans } from '@lingui/macro';
import Paper from '@mui/material/Paper';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import { ReactNode } from 'react';
import AttachMoneyOutlinedIcon from '@mui/icons-material/AttachMoneyOutlined';

export type LeaderboardTabLayoutProps = {
  value: 'streaks' | 'coins' | 'ambassador';
  children?: ReactNode;
};

export function LeaderboardTabLayout({
  value,
  children
}: LeaderboardTabLayoutProps) {
  return (
    <Paper>
      <Tabs value={value}>
        <Tab
          href="/leaderboard/streaks"
          value="streaks"
          label={<Trans id="leaderboard.tabs.streaks">Streaks</Trans>}
          icon={<FireIcon sx={{ fontSize: 16 }} />}
          iconPosition="end"
        />
        <Tab
          href="/leaderboard/coins"
          value="coins"
          label={<Trans id="leaderboard.tabs.coins">Coins</Trans>}
          icon={<GrowthCoinIcon sx={{ fontSize: 16 }} />}
          iconPosition="end"
        />
        <Tab
          href="/leaderboard/ambassador"
          value="ambassador"
          label={<Trans id="leaderboard.tabs.ambassador">Ambassador</Trans>}
          icon={
            <AttachMoneyOutlinedIcon sx={{ fontSize: 16 }} color="success" />
          }
          iconPosition="end"
        />
      </Tabs>
      {children}
    </Paper>
  );
}
