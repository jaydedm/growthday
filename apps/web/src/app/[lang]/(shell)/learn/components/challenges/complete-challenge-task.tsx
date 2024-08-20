import Button from '@mui/material/Button';
import { Trans } from '@lingui/macro';
import CheckIcon from '@mui/icons-material/Check';
import { ChallengeTaskProps } from '@/app/[lang]/(shell)/learn/components/challenges/challenge-task';
import { isCustomChallengeTask } from '@/app/[lang]/(shell)/learn/components/challenges/challenge-task/custom-challenge-task';
import { ChallengeProgress } from '@/api/challenges/types';
import {
  useCompleteChallengeTask,
  useUncompleteChallengeTask
} from '@/api/challenges/complete';
import useStableCallback from '@/hooks/use-stable-callback';
import { useEffect } from 'react';
import { snackbarStore } from '@/stores/snackbar-store';
import { useLingui } from '@lingui/react';

type CompleteChallengeTaskProps = Pick<
  ChallengeTaskProps,
  'task' | 'taskProgress' | 'day'
> & { challengeProgress: ChallengeProgress };

export function CompleteChallengeTask({
  task,
  taskProgress,
  challengeProgress,
  day
}: CompleteChallengeTaskProps) {
  const isCustomTask = isCustomChallengeTask(task);
  const isCompleted = !!taskProgress?.completeTime;

  const {
    mutate: complete,
    isPending: isCompleting,
    error: completeError
  } = useCompleteChallengeTask();
  const {
    mutate: uncomplete,
    isPending: isUncompleting,
    error: uncompleteError
  } = useUncompleteChallengeTask();

  const lingui = useLingui();
  useEffect(() => {
    if (completeError || uncompleteError) {
      snackbarStore.set.create(
        'error',
        lingui.i18n.t('error.something-went-wrong')
      );
    }
  }, [completeError, lingui, uncompleteError]);

  const isLoading = isCompleting || isUncompleting;

  const handleCompleteClick = useStableCallback(() => {
    if (isLoading) {
      return;
    }
    complete({
      progress: challengeProgress,
      taskId: task.slugId,
      dayId: day.slugId
    });
  });

  const handleUncompleteClick = useStableCallback(() => {
    if (isLoading) {
      return;
    }
    uncomplete({
      progress: challengeProgress,
      taskId: task.slugId,
      dayId: day.slugId
    });
  });

  if (!isCompleted) {
    return (
      <Button
        variant={'text'}
        startIcon={<CheckIcon />}
        disabled={isCustomTask}
        onClick={handleCompleteClick}
      >
        <Trans id={'challenge.task.mark-complete'}>Mark Complete</Trans>
      </Button>
    );
  }

  return (
    <Button
      variant={'text'}
      startIcon={<CheckIcon />}
      onClick={handleUncompleteClick}
    >
      <Trans id={'challenge.task.completed'}>Completed</Trans>
    </Button>
  );
}
