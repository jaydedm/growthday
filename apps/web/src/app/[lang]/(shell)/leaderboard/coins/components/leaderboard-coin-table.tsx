import { ListLeaderboard } from '@/api/leaderboard/types';
import { GrowthCoinIcon } from '@/assets/icons/growth-coins/growth-coin';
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
import range from 'lodash-es/range';

export type LeaderboardCoinTableProps = {
  month: string;
  isLoading: boolean;
  isFetchingNextPage: boolean;
  fetchNextPage: () => void;
  hasNextPage: boolean;
  items: ListLeaderboard[];
};

export function LeaderboardCoinTable({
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
              <Trans id="leaderboard.coins.table.name">Name</Trans>
            </TableCell>
            <TableCell width={120} align="right">
              <Trans id="leaderboard.coins.table.thisMonth">This Month</Trans>
            </TableCell>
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
                  {item.totalCoinsCount}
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
                  icon={<GrowthCoinIcon faded sx={{ fontSize: 56 }} />}
                  subtitle={
                    <Trans id="leaderboard.coins.table.emptyStateSubtitleCurrent">
                      Kick off the month strong! Complete activities in
                      GrowthDay to start earning coins and get your spot on the
                      leaderboard.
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
