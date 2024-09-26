'use client';

import { CardHeader, Stack, Typography } from '@mui/material';
import { Trans } from '@lingui/macro';
import { DashboardCardProps } from './types';
import { useListJournalsByParentId } from '../../../journal/api/list';
import { JournalPrivacy } from '@/app/[lang]/(shell)/journal/components/journal-privacy';
import { CreateJournal } from '@/app/[lang]/(shell)/journal/components/create-journal';
import { JournalEntry } from '@/app/[lang]/(shell)/journal/components/journal-entry';
import { CommentParentType } from '@/__generated__/API';
import { DashboardCardWrapper } from './card-wrapper';

type ListJournalTaskEntriesProps = {
  parentId: string;
};

export function ListJournalTaskEntries({
  parentId
}: ListJournalTaskEntriesProps) {
  const { data: list } = useListJournalsByParentId({
    parentId
  });

  if (list?.length) {
    return (
      <Stack direction="column">
        {list.map((journal) => (
          <JournalEntry
            journal={journal}
            key={journal.id}
            cardProps={{ boxShadow: 'none' }}
          />
        ))}
      </Stack>
    );
  }

  return null;
}

export function JournalCard({ card, onComplete }: DashboardCardProps) {
  const parentId = `dashboard#${card.date}#${card.id}`;
  const title = (
    <Typography variant="h6" fontWeight={600}>
      <Trans id="dashboard.journalTitle">
        Fill out today&apos;s mindset prompt
      </Trans>
    </Typography>
  );
  return (
    <DashboardCardWrapper
      parentId={parentId}
      parentType={CommentParentType.JOURNAL}
      commentsTitle={<CardHeader title={title} />}
    >
      <CardHeader title={title} action={<JournalPrivacy />} />
      <CreateJournal
        customPrompt={card.customPrompt}
        customPromptImage={card.image}
        parentId={parentId}
        onCreate={onComplete}
        paperContainerStyles={{
          boxShadow: 'none',
          p: 2,
          pt: 0,
          pb: 1
        }}
        disableAutofocus
        hideJournalPrompts
        hideImageUpload
      />
      <ListJournalTaskEntries parentId={parentId} />
    </DashboardCardWrapper>
  );
}
