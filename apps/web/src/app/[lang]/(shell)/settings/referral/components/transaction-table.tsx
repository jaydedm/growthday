import { useFormatCurrency } from '@/hooks/use-format-currency';
import { useLingui } from '@lingui/react';
import { useTheme } from '@mui/material';
import Box from '@mui/material/Box';
import useMediaQuery from '@mui/material/useMediaQuery';
import dayjs from 'dayjs';
import { useMemo } from 'react';
import { ReferralTransactions } from '../types';
import { DataGrid, GridColDef } from '@mui/x-data-grid';

export type TransactionTableProps = {
  transactions?: ReferralTransactions | null;
  isLoading: boolean;
};

export function TransactionTable({
  transactions,
  isLoading
}: TransactionTableProps) {
  const formatCurrency = useFormatCurrency();
  const muiTheme = useTheme();
  const belowLgBreakpoint = useMediaQuery(muiTheme.breakpoints.down('lg'));
  const linguiContext = useLingui();
  const columns: GridColDef<ReferralTransactions[0]>[] = useMemo(() => {
    const { i18n } = linguiContext;
    const baseWidth = belowLgBreakpoint ? 80 : 120;
    return [
      {
        field: 'visitorCount',
        headerName: i18n.t({
          id: 'referral.step4.table.clicks',
          message: 'Clicks'
        }),
        width: baseWidth
      },
      {
        field: 'leadsCount',
        headerName: i18n.t({
          id: 'referral.step4.table.leads',
          message: 'Leads'
        }),
        width: baseWidth
      },
      {
        field: 'customerCount',
        headerName: i18n.t({
          id: 'referral.step4.table.buyers',
          message: 'Buyers'
        }),
        width: baseWidth
      },
      {
        field: 'transactionMonth',
        headerName: i18n.t({
          id: 'referral.step4.table.month',
          message: 'Month'
        }),
        width: baseWidth + 40,
        valueGetter: (value) => dayjs.utc(value).format('MMM YYYY')
      },
      {
        field: 'earnings',
        headerName: i18n.t({
          id: 'referral.step4.table.amount',
          message: 'Amount'
        }),
        width: baseWidth + 40,
        valueGetter: (value) => formatCurrency(value)
      }
    ];
  }, [linguiContext, belowLgBreakpoint, formatCurrency]);

  return (
    <Box width="100%">
      <DataGrid
        autoHeight
        disableColumnMenu
        disableColumnResize
        disableColumnSorting
        rowSelection={false}
        loading={isLoading}
        density="compact"
        getRowId={(row) => row.transactionMonth}
        rows={transactions ?? []}
        columns={columns}
        initialState={{
          pagination: {
            paginationModel: {
              pageSize: 10
            }
          }
        }}
        pageSizeOptions={[5, 10, 20, 50, 100]}
      />
    </Box>
  );
}
