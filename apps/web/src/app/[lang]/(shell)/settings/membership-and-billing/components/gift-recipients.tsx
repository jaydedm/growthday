'use client';

import { Collapse, Stack, Typography } from '@mui/material';
import { Trans } from '@lingui/macro';
import { useStreamListGiftRecipients } from '../../gift/api/read-client';
import { GiftRecipientsTable } from './gift-recipients-table';

export function GiftRecipients() {
  const {
    data = [],
    isLoading,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage
  } = useStreamListGiftRecipients();

  if (!data.length) {
    return null;
  }

  return (
    <Collapse in={true}>
      <Stack direction="column">
        <Typography variant="h6" component="h3" fontWeight={600}>
          <Trans id="settings.membership-and-billing.giftRecipients">
            Gift Recipients
          </Trans>
        </Typography>
        <GiftRecipientsTable
          items={data}
          isLoading={isLoading}
          isFetchingNextPage={isFetchingNextPage}
          fetchNextPage={fetchNextPage}
          hasNextPage={hasNextPage}
        />
      </Stack>
    </Collapse>
  );
}
