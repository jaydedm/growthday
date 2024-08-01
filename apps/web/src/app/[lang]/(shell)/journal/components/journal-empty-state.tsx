import { JournalType } from '@/__generated__/API';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import emptyStateImg from '@/assets/images/journal-empty-state.webp';
import emptySearchStateImg from '@/assets/images/journal-empty-search-state.webp';
import Image from 'next/image';

export type JournalEmptyStateProps = {
  query?: string;
  journalType?: JournalType | '';
};

export function JournalEmptyState({
  journalType,
  query
}: JournalEmptyStateProps) {
  const { i18n } = useLingui();
  return (
    <Card>
      <CardContent sx={{ py: 4 }}>
        <Stack spacing={1} direction="column" alignItems="center">
          <Image
            width={160}
            height={160}
            src={query ? emptySearchStateImg : emptyStateImg}
            alt={i18n.t({
              id: 'journal.emptyStateImageAlt',
              message: 'No journal'
            })}
          />
          {query ? (
            <>
              <Typography color="text.secondary" variant="h6">
                <Trans id="journal.emptyStateTitleWithQuery">
                  No results found for &quot;{query}&quot;
                </Trans>
              </Typography>
              <Typography color="text.secondary">
                <Trans id="journal.emptyStateSubtitleWithQuery">
                  Revisit your search and try again
                </Trans>
              </Typography>
            </>
          ) : journalType ? (
            <>
              <Typography color="text.secondary" variant="h6">
                <Trans id="journal.emptyStateTitleWithType">
                  You haven&apos;t used this prompt yet.
                </Trans>
              </Typography>
              <Typography color="text.secondary">
                <Trans id="journal.emptyStateSubtitleWithType">
                  Why not start now? Choose this prompt to create a new Journal
                  entry.
                </Trans>
              </Typography>
            </>
          ) : (
            <>
              <Typography color="text.secondary" variant="h6">
                <Trans id="journal.emptyStateTitle">Ready to reflect?</Trans>
              </Typography>
              <Typography color="text.secondary">
                <Trans id="journal.emptyStateSubtitle">
                  Fill this space with your private observations, thoughts, and
                  dreams.
                </Trans>
              </Typography>
            </>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}
