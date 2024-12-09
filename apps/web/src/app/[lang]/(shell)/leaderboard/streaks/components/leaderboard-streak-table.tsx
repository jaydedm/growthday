import { ListLeaderboard } from '@/api/leaderboard/types';
import { FireIcon } from '@/assets/icons/dashboard/fire-icon';
import { EmptyState } from '@/components/empty-state';
import { InfiniteLoader } from '@/components/infinite-loader';
import { Trans } from '@lingui/macro';
import ChevronRightOutlined from '@mui/icons-material/ChevronRightOutlined';
import {
  Table,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableBody,
  Select,
  MenuItem,
  TableFooter,
  Button
} from '@mui/material';
import { blue, brown, grey, amber } from '@mui/material/colors';
import Skeleton from '@mui/material/Skeleton';
import { styled } from '@mui/material/styles';
import dayjs from 'dayjs';
import range from 'lodash-es/range';

export type LeaderboardStreakTableProps = {
  selectedMonth: string;
  setSelectedMonth: (month: string) => void;
  month: string;
  isLoading: boolean;
  isFetchingNextPage: boolean;
  fetchNextPage: () => void;
  hasNextPage: boolean;
  items: ListLeaderboard[];
};

function getRankingBadgeColor(rank: number) {
  switch (rank) {
    case 1:
      return {
        gradient: [amber['600'], amber['400']],
        shadow: amber['700'],
        text: brown['500']
      };
    case 2:
      return {
        gradient: [blue['100'], blue['50']],
        shadow: blue['300'],
        text: blue['600']
      };
    case 3:
      return {
        gradient: [brown['400'], brown['300']],
        shadow: brown['500'],
        text: brown['800']
      };
    default:
      if (rank <= 10) {
        return {
          gradient: [grey['200'], grey['200']],
          shadow: grey['500'],
          text: grey['800']
        };
      }
  }
}

const RankingBadge = styled('span', {
  shouldForwardProp: (propName: string) =>
    !['rank', 'visible'].includes(propName)
})<{ rank: number; visible: boolean }>(({ rank, visible }) => {
  const badgeColor = getRankingBadgeColor(rank);
  return {
    borderRadius: 6,
    height: 24,
    width: 24,
    margin: '-1px 0',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',

    ...(badgeColor &&
      visible && {
        fontWeight: 600,
        background: `linear-gradient(45deg, ${badgeColor.gradient[0]} 50%, ${badgeColor.gradient[1]} 50%)`,
        color: badgeColor.text,
        boxShadow: `0px 2px 0px ${badgeColor.shadow}`
      })
  };
});

export function LeaderboardStreakTable({
  selectedMonth,
  setSelectedMonth,
  month,
  isLoading,
  isFetchingNextPage,
  fetchNextPage,
  hasNextPage,
  items
}: LeaderboardStreakTableProps) {
  const lastMonth = dayjs(month, 'YYYY-MM').subtract(1, 'month');
  const lastMonthValue = lastMonth.format('YYYY-MM');
  const lastMonthLabel = lastMonth.format('MMMM YYYY');
  return (
    <TableContainer>
      <Table>
        <TableHead sx={{ '.MuiTableCell-root': { fontWeight: 500 } }}>
          <TableRow>
            <TableCell width={60} align="right">
              #
            </TableCell>
            <TableCell>
              <Trans id="leaderboard.streaks.table.name">Name</Trans>
            </TableCell>
            <TableCell width={120} align="right" sx={{ p: 1 }}>
              {/*<Select*/}
              {/*  size="small"*/}
              {/*  margin="none"*/}
              {/*  value={selectedMonth}*/}
              {/*  onChange={(event) => setSelectedMonth(event.target.value)}*/}
              {/*>*/}
              {/*  <MenuItem value={month}>*/}
              {/*    <Trans id="leaderboard.streaks.table.currentMonth">*/}
              {/*      Current Month*/}
              {/*    </Trans>*/}
              {/*  </MenuItem>*/}
              {/*  <MenuItem value={lastMonthValue}>{lastMonthLabel}</MenuItem>*/}
              {/*</Select>*/}
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody sx={{ '.MuiTableCell-root': { border: 'none' } }}>
          {items.length > 0 &&
            items.map((item, index) => (
              <TableRow
                key={index}
                sx={{
                  ...(index < 10
                    ? {
                        backgroundColor: (theme) =>
                          `rgba(${theme.vars.palette.primary.lightChannel} / 0.1)`
                      }
                    : {})
                }}
              >
                <TableCell width={60} align="right">
                  <RankingBadge
                    visible={selectedMonth === lastMonthValue}
                    rank={index + 1}
                  >
                    {index + 1}
                  </RankingBadge>
                </TableCell>
                <TableCell>{item.profile?.displayName ?? ''}</TableCell>
                <TableCell width={120} align="right">
                  {item.highestStreakCount}
                </TableCell>
              </TableRow>
            ))}
          {month === selectedMonth && !items.length && !isLoading && (
            <TableRow>
              <TableCell padding="none" colSpan={3}>
                <EmptyState
                  elevation={0}
                  sx={{
                    py: 8,
                    maxWidth: 'sm',
                    margin: 'auto',
                    backgroundColor: 'transparent'
                  }}
                  icon={<FireIcon faded sx={{ fontSize: 56 }} />}
                  subtitle={
                    <Trans id="leaderboard.streaks.table.emptyStateSubtitleCurrent">
                      The new month has just begun! Be the first to complete
                      your daily growth streaks and lead the way!
                    </Trans>
                  }
                  action={
                    <Button
                      href="/"
                      variant="outlined"
                      size="large"
                      endIcon={<ChevronRightOutlined />}
                    >
                      <Trans id="leaderboard.streaks.table.emptyStateAction">
                        Complete Today&apos;s Tasks
                      </Trans>
                    </Button>
                  }
                />
              </TableCell>
            </TableRow>
          )}
        </TableBody>
        <InfiniteLoader
          component="tfoot"
          isLoading={isLoading || isFetchingNextPage}
          loadMore={!isLoading ? fetchNextPage : undefined}
          hasMore={isLoading || hasNextPage}
          sx={{ '.MuiTableCell-root': { border: 'none' } }}
        >
          {range(4).map((index) => (
            <TableRow key={index}>
              <TableCell colSpan={3}>
                <Skeleton variant="rounded" />
              </TableCell>
            </TableRow>
          ))}
        </InfiniteLoader>
      </Table>
    </TableContainer>
  );
}
