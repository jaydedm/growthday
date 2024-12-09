import { StripeTransaction } from '@/api/payments/types';
import { EmptyState } from '@/components/empty-state';
import { InfiniteLoader } from '@/components/infinite-loader';
import { useFormatCurrency } from '@/hooks/use-format-currency';
import { Trans } from '@lingui/macro';
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
import {
  Link,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableFooter,
  TableHead,
  TablePagination,
  TableRow
} from '@mui/material';
import Skeleton from '@mui/material/Skeleton';
import dayjs from 'dayjs';
import range from 'lodash-es/range';
import { RefObject } from 'react';

export type PurchaseHistoryTableProps = {
  isLoading: boolean;
  isFetchingNextPage: boolean;
  fetchNextPage: () => void;
  hasNextPage: boolean;
  items: StripeTransaction[];
  tableContainerRef?: RefObject<HTMLDivElement>;
};

export function PurchaseHistoryTable({
  isLoading,
  isFetchingNextPage,
  fetchNextPage,
  hasNextPage,
  items,
  tableContainerRef
}: PurchaseHistoryTableProps) {
  const formatCurrency = useFormatCurrency();
  return (
    <TableContainer
      ref={tableContainerRef}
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
            <TableCell sx={{ width: '65%' }}>
              <Trans id="settings.membership-and-billing.purchaseHistoryDescription">
                Description
              </Trans>
            </TableCell>
            <TableCell>
              <Trans id="settings.membership-and-billing.purchaseHistoryInvoices">
                Invoices
              </Trans>
            </TableCell>
            <TableCell>
              <Trans id="settings.membership-and-billing.purchaseHistoryAmount">
                Amount
              </Trans>
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody sx={{ '.MuiTableCell-root': { border: 'none' } }}>
          {items.length > 0 &&
            items.map((item) => (
              <TableRow key={item.id}>
                <TableCell sx={{ width: '65%' }}>{item.description}</TableCell>
                <TableCell>
                  <Link href={item.invoicePdfUrl ?? ''} target="_blank">
                    {dayjs.utc(item.date).tz().format('MMM DD, YYYY')}
                  </Link>
                </TableCell>
                <TableCell>
                  {formatCurrency(item.amount / 100, item.currency)}
                </TableCell>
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
                    <Trans id="settings.membership-and-billing.purchaseHistory.emptyState">
                      No transactions yet!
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
