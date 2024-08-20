import { SocialShareBar } from '@/components/social-share/social-share-bar';
import { ChallengeTaskProps } from '@/app/[lang]/(shell)/learn/components/challenges/challenge-task/challenge-task';
import { ChallengeProgress } from '@/api/challenges/types';
import { useCompleteChallengeTask } from '@/api/challenges/complete';
import useStableCallback from '@/hooks/use-stable-callback';
import { useLingui } from '@lingui/react';
import { useEffect } from 'react';
import { snackbarStore } from '@/stores/snackbar-store';

type ShareChallengeTaskProps = Pick<
  ChallengeTaskProps,
  'task' | 'taskProgress' | 'day'
> & { challengeProgress: ChallengeProgress };

export function ShareChallengeTask({
  task,
  challengeProgress,
  day,
  taskProgress
}: ShareChallengeTaskProps) {
  const isCompleted = !!taskProgress?.completeTime;

  const {
    mutate: complete,
    isPending: isCompleting,
    error: completeError
  } = useCompleteChallengeTask();

  const handleShare = useStableCallback(() => {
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

  return <SocialShareBar onShare={handleShare} />;
}
