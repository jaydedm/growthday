'use client';

import { StripeTransaction } from '@/api/payments/types';
import { EmptyState } from '@/components/empty-state';
import { useFormatCurrency } from '@/hooks/use-format-currency';
import { Trans } from '@lingui/macro';
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
import {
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
import { useState, MouseEvent, ChangeEvent } from 'react';

export type PurchaseHistoryTableProps = {
  isLoading: boolean;
  items: StripeTransaction[];
};

export function PurchaseHistoryTable({
  items,
  isLoading
}: PurchaseHistoryTableProps) {
  const formatCurrency = useFormatCurrency();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const handleChangePage = (
    _event: MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const rowsToRender =
    rowsPerPage > 0
      ? items.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
      : items;

  return (
    <TableContainer
      sx={{
        borderWidth: 1,
        borderStyle: 'solid',
        borderColor: 'divider',
        borderRadius: 1
      }}
    >
      <Table>
        <TableHead sx={{ '.MuiTableCell-root': { fontWeight: 500 } }}>
          <TableRow>
            <TableCell>
              <Trans id="settings.membership-and-billing.purchaseHistoryDescription">
                Description
              </Trans>
            </TableCell>
            <TableCell>
              <Trans id="settings.membership-and-billing.purchaseHistoryInvoices">
                Invoices
              </Trans>
            </TableCell>
            {/*TODO: to be enabled after backend support*/}
            {/*<TableCell>*/}
            {/*  <Trans id="settings.membership-and-billing.purchaseHistoryPaymentMethod">*/}
            {/*    Payment Method*/}
            {/*  </Trans>*/}
            {/*</TableCell>*/}
            <TableCell>
              <Trans id="settings.membership-and-billing.purchaseHistoryAmount">
                Amount
              </Trans>
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody sx={{ '.MuiTableCell-root': { border: 'none' } }}>
          {items.length > 0 &&
            rowsToRender.map((item) => (
              <TableRow key={item.id}>
                <TableCell>{item.description}</TableCell>
                <TableCell>
                  {dayjs.utc(item.date).tz().format('MMM DD, YYYY')}
                </TableCell>
                {/*TODO: to be enabled after backend support*/}
                {/*<TableCell>•••• •••• •••• {item.last4}</TableCell>*/}
                <TableCell>
                  {formatCurrency(item.amount, item.currency)}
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
          {isLoading &&
            range(4).map((index) => (
              <TableRow key={index}>
                <TableCell colSpan={4}>
                  <Skeleton variant="rounded" />
                </TableCell>
              </TableRow>
            ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TablePagination
              rowsPerPageOptions={[10, 25, 50, 100]}
              colSpan={4}
              count={items.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
          </TableRow>
        </TableFooter>
      </Table>
    </TableContainer>
  );
}
