import { ChallengeTaskProps } from '@/app/[lang]/(shell)/learn/components/challenges/challenge-task/challenge-task';
import { EntityType } from '@/__generated__/API';
import { JournalChallengeTask } from '@/app/[lang]/(shell)/learn/components/challenges/challenge-task/journal-challenge-task';
import { ShareChallengeTask } from '@/app/[lang]/(shell)/learn/components/challenges/challenge-task/share-challenge-task';
import { useCompleteChallengeTask } from '@/api/challenges/complete';
import useStableCallback from '@/hooks/use-stable-callback';
import { snackbarStore } from '@/stores/snackbar-store';
import { useLingui } from '@lingui/react';
import { useEffect } from 'react';

export type CustomChallengeTaskProps = Pick<
  ChallengeTaskProps,
  'task' | 'taskProgress' | 'day' | 'challenge' | 'challengeProgress'
> & { isChallengeReadOnly?: boolean };

export function isCustomChallengeTask(task: CustomChallengeTaskProps['task']) {
  return task.entityType !== EntityType.CHALLENGE_TASK_ITEM;
}

export function CustomChallengeTask({
  task,
  challengeProgress,
  taskProgress,
  day,
  challenge,
  isChallengeReadOnly
}: CustomChallengeTaskProps) {
  const isCompleted = !!taskProgress?.completeTime;

  const {
    mutate: complete,
    isPending: isCompleting,
    error: completeError
  } = useCompleteChallengeTask();

  const onComplete = useStableCallback(() => {
    if (
      isCompleting ||
      isCompleted ||
      isChallengeReadOnly ||
      !challengeProgress
    ) {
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

  const parentId = `${challenge.slugId}#${day.slugId}#${task.slugId}#${challengeProgress?.id ?? ''}`;

  switch (task.entityType) {
    case EntityType.CHALLENGE_TASK_JOURNAL:
      return (
        <JournalChallengeTask
          isReadonly={isChallengeReadOnly}
          parentId={parentId}
          onCreate={onComplete}
        />
      );
    case EntityType.CHALLENGE_TASK_SHARE:
      return <ShareChallengeTask onShare={onComplete} />;
    default:
      return null;
  }
}
