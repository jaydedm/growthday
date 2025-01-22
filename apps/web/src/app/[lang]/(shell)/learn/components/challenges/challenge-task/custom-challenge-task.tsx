import { EntityType } from '@/__generated__/API';
import { useCompleteChallengeTask } from '@/api/challenges/complete';
import { JournalInlineEditor } from '@/app/[lang]/(shell)/journal/components/journal-inline-editor';
import useStableCallback from '@/hooks/use-stable-callback';
import { snackbarStore } from '@/stores/snackbar-store';
import { useLingui } from '@lingui/react';
import { useEffect } from 'react';
import { ChallengeTaskProps } from './challenge-task';
import { ShareChallengeTask } from './share-challenge-task';
import { Entitlement } from '@/entitlements/enums';

export type CustomChallengeTaskProps = Pick<
  ChallengeTaskProps,
  'task' | 'taskProgress' | 'day' | 'challenge' | 'challengeProgress'
> & { isChallengeReadOnly?: boolean };

export function isCustomChallengeTask(task: CustomChallengeTaskProps['task']) {
  return task.entityType !== EntityType.CHALLENGE_TASK_ITEM;
}

export function canMarkChallengeTaskComplete(
  task: CustomChallengeTaskProps['task']
) {
  return (
    task.entityType === EntityType.CHALLENGE_TASK_ITEM ||
    task.entityType === EntityType.CHALLENGE_TASK_SHARE
  );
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
      taskId: task.id,
      dayId: day.id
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

  const parentId = `${challenge.id}#${day.id}#${task.id}#${challengeProgress?.id ?? ''}`;

  switch (task.entityType) {
    case EntityType.CHALLENGE_TASK_JOURNAL:
      return (
        <JournalInlineEditor
          disableContentContainerStyles
          hideDate={false}
          readOnly={isChallengeReadOnly}
          parentId={parentId}
          onCreate={onComplete}
          requiredEntitlements={(challenge.requiredEntitlements || []) as Entitlement[]}
        />
      );
    case EntityType.CHALLENGE_TASK_SHARE:
      return <ShareChallengeTask onShare={onComplete} />;
    default:
      return null;
  }
}
