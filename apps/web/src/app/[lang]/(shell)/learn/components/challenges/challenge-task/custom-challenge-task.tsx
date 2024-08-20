import { ChallengeTaskProps } from '@/app/[lang]/(shell)/learn/components/challenges/challenge-task/challenge-task';
import { EntityType } from '@/__generated__/API';
import { JournalChallengeTask } from '@/app/[lang]/(shell)/learn/components/challenges/challenge-task/journal-challenge-task';
import { ShareChallengeTask } from '@/app/[lang]/(shell)/learn/components/challenges/challenge-task/share-challenge-task';
import { ChallengeProgress } from '@/api/challenges/types';

export type CustomChallengeTaskProps = Pick<
  ChallengeTaskProps,
  'task' | 'taskProgress' | 'day' | 'challenge'
> & { challengeProgress: ChallengeProgress };

export function isCustomChallengeTask(task: CustomChallengeTaskProps['task']) {
  return task.entityType !== EntityType.CHALLENGE_TASK_ITEM;
}

export function CustomChallengeTask({
  task,
  challengeProgress,
  taskProgress,
  day,
  challenge
}: CustomChallengeTaskProps) {
  switch (task.entityType) {
    case EntityType.CHALLENGE_TASK_JOURNAL:
      return (
        <JournalChallengeTask
          taskProgress={taskProgress}
          task={task}
          day={day}
          challengeProgress={challengeProgress}
          challenge={challenge}
        />
      );
    case EntityType.CHALLENGE_TASK_SHARE:
      return (
        <ShareChallengeTask
          taskProgress={taskProgress}
          task={task}
          day={day}
          challengeProgress={challengeProgress}
        />
      );
    default:
      return null;
  }
}
