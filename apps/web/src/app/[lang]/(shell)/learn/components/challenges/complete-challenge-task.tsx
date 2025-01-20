import {
  useCompleteChallengeTask,
  useUncompleteChallengeTask
} from '@/api/challenges/complete';
import { ChallengeProgress } from '@/api/challenges/types';
import { ChallengeTaskProps } from '@/app/[lang]/(shell)/learn/components/challenges/challenge-task';
import { canMarkChallengeTaskComplete } from '@/app/[lang]/(shell)/learn/components/challenges/challenge-task/custom-challenge-task';
import useStableCallback from '@/hooks/use-stable-callback';
import { snackbarStore } from '@/stores/snackbar-store';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import CheckIcon from '@mui/icons-material/Check';
import Button from '@mui/material/Button';
import { useEffect } from 'react';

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
  const canMarkComplete = canMarkChallengeTaskComplete(task);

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
  const isDisabled = !canMarkComplete || !!disabled;

  const handleCompleteClick = useStableCallback(() => {
    if (isLoading || isDisabled) {
      return;
    }
    complete({
      progress: challengeProgress,
      taskId: task.id,
      dayId: day.id
    });
  });

  const handleUncompleteClick = useStableCallback(() => {
    if (isLoading || isDisabled) {
      return;
    }
    uncomplete({
      progress: challengeProgress,
      taskId: task.id,
      dayId: day.id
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
