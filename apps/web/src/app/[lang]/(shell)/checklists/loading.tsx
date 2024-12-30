'use client';

import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { ChecklistCalendar } from './components/checklist-calendar';
import { ChecklistListLoading } from './components/checklist-list-loading';
import { useAuthStore } from '@/stores/auth-store-provider';

export default function Loading() {
  const authStore = useAuthStore();
  const user = authStore.useTracked.user();
  return (
    <>
      <Box display="flex" flexDirection="row" justifyContent="space-between">
        <Typography
          data-testid="page-heading"
          variant="h5"
          component="h1"
          sx={{ marginTop: '-16px' }}
        >
          <Trans id="checklists.page-heading">Checklists</Trans>
        </Typography>
      </Box>

      <ChecklistCalendar />

      <Paper
        sx={{
          mt: 2,
          borderRadius: 1,
          padding: '20px',
          minHeight: user ? '180px' : '130px'
        }}
      >
        <ChecklistListLoading />
      </Paper>
    </>
  );
}
