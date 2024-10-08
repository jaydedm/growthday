'use client'

import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { ChecklistPageHeader } from './components/checklist-page-header';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {

  return (
    <Box>
      <ChecklistPageHeader />

      <Stack direction="column" spacing={2} sx={{ mt: 3 }}>
        <Typography variant="h6" component="h2">
          <Trans id="checklist.errors.generic">Oops! Something went wrong.</Trans>
        </Typography>

        {process.env.NODE_ENV !== 'production' && (
          <Paper sx={{ p: 2 }}>
            <Stack direction="column" spacing={2}>
              <Box>{error.name}: {error.message}</Box>
              {error.cause !== undefined && <Box>Cause: {error.cause?.toString()}</Box>}
              {error.digest && <Box>Digest: {error.digest}</Box>}
              {error.stack && <Box>Stack: {error.stack}</Box>}
            </Stack>
          </Paper>
        )}

        <Button
          onClick={() => reset()}
        >
          <Trans id="checklist.errors.tryAgain">Try Again</Trans>
        </Button>
      </Stack>
    </Box>
  )
}