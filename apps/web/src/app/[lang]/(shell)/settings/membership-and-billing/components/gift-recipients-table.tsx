import { EmptyState } from '@/components/empty-state';
import { InfiniteLoader } from '@/components/infinite-loader';
import { Trans } from '@lingui/macro';
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow
} from '@mui/material';
import Skeleton from '@mui/material/Skeleton';
import range from 'lodash-es/range';
import { GiftRecipient } from '../../gift/api/query-options';

export type GiftRecipientsTableProps = {
  isLoading: boolean;
  isFetchingNextPage: boolean;
  fetchNextPage: () => void;
  hasNextPage: boolean;
  items: GiftRecipient[];
};

export function GiftRecipientsTable({
  isLoading,
  isFetchingNextPage,
  fetchNextPage,
  hasNextPage,
  items
}: GiftRecipientsTableProps) {
  return (
    <TableContainer
      sx={{
        maxHeight: 440,
        borderWidth: 1,
        borderStyle: 'solid',
        borderColor: 'divider',
        borderRadius: 1
      }}
    >
      <Table stickyHeader>
        <TableHead sx={{ '.MuiTableCell-root': { fontWeight: 500 } }}>
          <TableRow>
            <TableCell>
              <Trans id="settings.membership-and-billing.giftSubscriptionFirstName">
                First Name
              </Trans>
            </TableCell>
            <TableCell>
              <Trans id="settings.membership-and-billing.giftSubscriptionLastName">
                Last Name
              </Trans>
            </TableCell>
            <TableCell>
              <Trans id="settings.membership-and-billing.giftSubscriptionEmail">
                Email
              </Trans>
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody sx={{ '.MuiTableCell-root': { border: 'none' } }}>
          {items.length > 0 &&
            items.map((member) => (
              <TableRow key={member.id}>
                <TableCell>{member.firstName}</TableCell>
                <TableCell>{member.lastName}</TableCell>
                <TableCell>{member.email}</TableCell>
              </TableRow>
            ))}
          {!items.length && !isLoading && (
            <TableRow>
              <TableCell padding="none" colSpan={4}>
                <EmptyState
                  elevation={0}
                  sx={{
                    py: 8,
                    maxWidth: 'sm',
                    margin: 'auto',
                    backgroundColor: 'transparent'
                  }}
                  icon={
                    <InboxOutlinedIcon
                      sx={{
                        fontSize: 64,
                        color: 'text.disabled'
                      }}
                    />
                  }
                  subtitle={
                    <Trans id="settings.membership-and-billing.giftSubscriptionEmptyState">
                      No Recipients yet!
                    </Trans>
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
