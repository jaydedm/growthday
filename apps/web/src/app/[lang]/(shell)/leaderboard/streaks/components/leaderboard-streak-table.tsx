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
import Skeleton from '@mui/material/Skeleton';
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
  return (
    <TableContainer>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell sx={{ fontWeight: 500 }} width={60} align="right">
              #
            </TableCell>
            <TableCell sx={{ fontWeight: 500 }}>
              <Trans id="leaderboard.streaks.table.name">Name</Trans>
            </TableCell>
            <TableCell width={120} align="right" sx={{ p: 1 }}>
              <Select
                size="small"
                margin="none"
                value={selectedMonth}
                onChange={(event) => setSelectedMonth(event.target.value)}
              >
                <MenuItem value={month}>
                  <Trans id="leaderboard.streaks.table.currentMonth">
                    Current Month
                  </Trans>
                </MenuItem>
                <MenuItem value={lastMonth.format('YYYY-MM')}>
                  {lastMonth.format('MMMM YYYY')}
                </MenuItem>
              </Select>
            </TableCell>
          </TableRow>
        </TableHead>
        {items.length > 0 && (
          <TableBody>
            {items.map((item, index) => (
              <TableRow
                key={index}
                sx={{
                  td: { border: 0 },
                  ...(index < 10
                    ? {
                        backgroundColor: (theme) =>
                          `rgba(${theme.vars.palette.primary.lightChannel} / 0.1)`
                      }
                    : {})
                }}
              >
                <TableCell width={60} align="right">
                  {index + 1}
                </TableCell>
                <TableCell>{item.profile?.displayName ?? ''}</TableCell>
                <TableCell width={120} align="right">
                  {item.highestStreakCount}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        )}
        {month === selectedMonth && !items.length && !isLoading && (
          <TableBody>
            <TableRow
              sx={{
                td: { border: 0 }
              }}
            >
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
          </TableBody>
        )}
        <InfiniteLoader
          component="tfoot"
          isLoading={isLoading || isFetchingNextPage}
          loadMore={!isLoading ? fetchNextPage : undefined}
          hasMore={isLoading || hasNextPage}
        >
          {range(4).map((index) => (
            <TableRow
              key={index}
              sx={{
                td: { border: 0 }
              }}
            >
              <TableCell colSpan={3}>
                <Skeleton variant="rectangular" sx={{ borderRadius: 1 }} />
              </TableCell>
            </TableRow>
          ))}
        </InfiniteLoader>
      </Table>
    </TableContainer>
  );
}
