'use client';

import { Box, Card, CardContent } from '@mui/material';
import { DashboardCardProps } from './types';
import { useListJournalsByParentId } from '../../../journal/api/list';
import { CreateJournal } from '../../../journal/components/create-journal';
import { JournalEntry } from '../../../journal/components/journal-entry';

type ListJournalTaskEntriesProps = {
  parentId: string;
};

function ListJournalTaskEntries({ parentId }: ListJournalTaskEntriesProps) {
  const { data: list } = useListJournalsByParentId({
    parentId
  });

  if (list?.length) {
    return (
      <Box mt={2}>
        {list.map((journal) => (
          <JournalEntry
            journal={journal}
            key={journal.id}
            cardProps={{ boxShadow: 'none' }}
          />
        ))}
      </Box>
    );
  }

  return null;
}

export function JournalCard({ card, onComplete }: DashboardCardProps) {
  const parentId = `dashboard#${card.date}#${card.id}`;
  return (
    <Card>
      <CardContent>
        <CreateJournal
          customPrompt={card.customPrompt}
          customPromptImage={card.image}
          parentId={parentId}
          onCreate={onComplete}
          paperContainerStyles={{ boxShadow: 'none', p: 0 }}
          disableAutofocus
          hideJournalPrompts
        />
        <ListJournalTaskEntries parentId={parentId} />
      </CardContent>
    </Card>
  );
}
