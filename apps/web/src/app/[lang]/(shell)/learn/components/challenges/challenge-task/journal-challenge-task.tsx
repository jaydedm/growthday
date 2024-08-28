import { CreateJournal } from '@/app/[lang]/(shell)/journal/components/create-journal';
import { ChallengeTaskProps } from '@/app/[lang]/(shell)/learn/components/challenges/challenge-task/challenge-task';
import { ChallengeProgress } from '@/api/challenges/types';
import { useCompleteChallengeTask } from '@/api/challenges/complete';
import useStableCallback from '@/hooks/use-stable-callback';
import { useLingui } from '@lingui/react';
import { useEffect } from 'react';
import { snackbarStore } from '@/stores/snackbar-store';
import { useListJournalsByParentId } from '@/app/[lang]/(shell)/journal/api/list';
import { JournalEntry } from '@/app/[lang]/(shell)/journal/components/journal-entry';
import Box from '@mui/material/Box';
import { CustomChallengeTaskProps } from './custom-challenge-task';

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

export type JournalChallengeTaskProps = {
  parentId: string;
  onCreate?(): void | Promise<void>;
  isReadonly?: boolean;
};

export function JournalChallengeTask({
  parentId,
  onCreate,
  isReadonly
}: JournalChallengeTaskProps) {
  return (
    <>
      <CreateJournal
        parentId={parentId}
        onCreate={onCreate}
        paperContainerStyles={{ boxShadow: 'none', pb: 0, px: 0 }}
        disableAutofocus
        hideJournalPrompts
        readOnly={isReadonly}
      />
      <ListJournalTaskEntries parentId={parentId} />
    </>
  );
}
