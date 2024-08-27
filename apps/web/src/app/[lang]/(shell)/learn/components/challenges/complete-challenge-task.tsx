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

type CompleteChallengeTaskProps = Pick<ChallengeTaskProps, 'task' | 'day'> & {
  isCompleted?: boolean;
  challengeProgress: ChallengeProgress;
  disabled?: boolean;
};

export function CompleteChallengeTask({
  task,
  isCompleted,
  challengeProgress,
  day,
  disabled
}: CompleteChallengeTaskProps) {
  const isCustomTask = isCustomChallengeTask(task);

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
  const isDisabled = isCustomTask || !!disabled;

  const handleCompleteClick = useStableCallback(() => {
    if (isLoading || isDisabled) {
      return;
    }
    complete({
      progress: challengeProgress,
      taskId: task.slugId,
      dayId: day.slugId
    });
  });

  const handleUncompleteClick = useStableCallback(() => {
    if (isLoading || isDisabled) {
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
        disabled={isDisabled}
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
      disabled={isDisabled}
      onClick={handleUncompleteClick}
    >
      <Trans id={'challenge.task.completed'}>Completed</Trans>
    </Button>
  );
}
