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

export type JournalChallengeTaskProps = Pick<
  ChallengeTaskProps,
  'task' | 'taskProgress' | 'day' | 'challenge'
> & { challengeProgress: ChallengeProgress };

export function JournalChallengeTask({
  challengeProgress,
  task,
  taskProgress,
  day,
  challenge
}: JournalChallengeTaskProps) {
  const isCompleted = !!taskProgress?.completeTime;

  const {
    mutate: complete,
    isPending: isCompleting,
    error: completeError
  } = useCompleteChallengeTask();

  const handleCreate = useStableCallback(() => {
    if (isCompleting || isCompleted) {
      return;
    }
    complete({
      progress: challengeProgress,
      taskId: task.slugId,
      dayId: day.slugId
    });
  });

  const lingui = useLingui();
  useEffect(() => {
    if (completeError) {
      snackbarStore.set.create(
        'error',
        lingui.i18n.t('error.something-went-wrong')
      );
    }
  }, [completeError, lingui]);

  const parentId = `${challenge.slugId}#${day.slugId}#${task.slugId}`;

  return (
    <>
      <CreateJournal
        parentId={parentId}
        onCreate={handleCreate}
        paperContainerStyles={{ boxShadow: 'none', pb: 0, px: 0 }}
        disableAutofocus
        hideJournalPrompts
      />
      <ListJournalTaskEntries parentId={parentId} />
    </>
  );
}
