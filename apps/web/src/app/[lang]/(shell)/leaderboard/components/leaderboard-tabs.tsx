'use client';

import { FireIcon } from '@/assets/icons/dashboard/fire-icon';
import { GrowthCoinIcon } from '@/assets/icons/growth-coins/growth-coin';
import { useCleanPathname } from '@/hooks/use-clean-pathname';
import { Trans } from '@lingui/macro';
import AttachMoneyOutlinedIcon from '@mui/icons-material/AttachMoneyOutlined';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';

export function LeaderboardTabs() {
  const pathname = useCleanPathname();
  const activeTab = pathname.split('/').pop() || 'streaks';

  return (
    <Tabs
      value={activeTab}
      sx={{
        '&, & .MuiTab-root': {
          minHeight: 44
        }
      }}
    >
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
        href="/leaderboard/ambassadors"
        value="ambassadors"
        label={<Trans id="leaderboard.tabs.ambassadors">Ambassadors</Trans>}
        icon={<AttachMoneyOutlinedIcon sx={{ fontSize: 16 }} color="success" />}
        iconPosition="end"
      />
    </Tabs>
  );
}
