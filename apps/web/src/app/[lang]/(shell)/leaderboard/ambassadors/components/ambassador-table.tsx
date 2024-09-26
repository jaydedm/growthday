import { ListLeaderboard } from '@/api/leaderboard/types';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import { EmptyState } from '@/components/empty-state';
import { InfiniteLoader } from '@/components/infinite-loader';
import { Trans } from '@lingui/macro';
import {
  Table,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableBody
} from '@mui/material';
import Skeleton from '@mui/material/Skeleton';
import { alpha } from '@mui/material/styles';
import range from 'lodash-es/range';

export type LeaderboardCoinTableProps = {
  month: string;
  isLoading: boolean;
  isFetchingNextPage: boolean;
  fetchNextPage: () => void;
  hasNextPage: boolean;
  items: ListLeaderboard[];
};

export function AmbassadorTable({
  month,
  isLoading,
  isFetchingNextPage,
  fetchNextPage,
  hasNextPage,
  items
}: LeaderboardCoinTableProps) {
  return (
    <TableContainer>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell sx={{ fontWeight: 500 }} width={60} align="right">
              #
            </TableCell>
            <TableCell sx={{ fontWeight: 500 }}>
              <Trans id="leaderboard.ambassador.table.name">Name</Trans>
            </TableCell>
            <TableCell width={120} align="right" />
          </TableRow>
        </TableHead>
        {items.length > 0 && (
          <TableBody>
            {items.map((item, index) => (
              <TableRow
                key={index}
                sx={{
                  td: { border: 0 }
                }}
              >
                <TableCell width={60} align="right">
                  {index + 1}
                </TableCell>
                <TableCell>{item.profile?.displayName ?? ''}</TableCell>
                <TableCell width={120} align="right">
                  {item.totalReferralsCount}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        )}
        {!items.length && !isLoading && (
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
                  icon={
                    <AttachMoneyIcon
                      sx={(theme) => ({
                        fontSize: 64,
                        color: theme.palette.action.hover,
                        fill: theme.palette.action.hover,
                        strokeWidth: 1,
                        stroke: theme.palette.action.focus
                      })}
                    />
                  }
                  subtitle={
                    <Trans id="leaderboard.ambassador.table.emptyStateSubtitleCurrent">
                      Rise and shine! It&apos;s the first of the month—time to
                      share GrowthDay and spark your path to success! Fresh
                      month, fresh momentum! Lead with GrowthDay, inspire
                      others, and watch your impact (and earnings) grow!
                    </Trans>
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
