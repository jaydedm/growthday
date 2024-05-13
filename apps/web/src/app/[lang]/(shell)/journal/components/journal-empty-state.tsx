import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import img from '@/assets/images/journal-empty-state.webp';
import Image from 'next/image';

export function JournalEmptyState() {
  const { i18n } = useLingui();
  return (
    <Card>
      <CardContent sx={{ py: 4 }}>
        <Stack spacing={1} direction="column" alignItems="center">
          <Image
            width={160}
            height={160}
            src={img}
            alt={i18n.t({
              id: 'journal.emptyStateImageAlt',
              message: 'No journal',
            })}
          />
          <Typography color="text.secondary" variant="h6">
            <Trans id="journal.emptyStateTitle">Ready to reflect?</Trans>
          </Typography>
          <Typography color="text.secondary">
            <Trans id="journal.emptyStateSubtitle">
              Fill this space with your private observations, thoughts, and
              dreams.
            </Trans>
          </Typography>
        </Stack>
      </CardContent>
    </Card>
  );
}
