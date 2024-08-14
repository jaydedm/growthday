import { ChallengeTaskProps } from '@/app/[lang]/(shell)/learn/components/challenges/challenge-task/challenge-task';
import { EntityType } from '@/__generated__/API';
import { JournalChallengeTask } from '@/app/[lang]/(shell)/learn/components/challenges/challenge-task/journal-challenge-task';
import { ShareChallengeTask } from '@/app/[lang]/(shell)/learn/components/challenges/challenge-task/share-challenge-task';

export type CustomChallengeTaskProps = Pick<ChallengeTaskProps, 'task'>;

export function CustomChallengeTask({ task }: CustomChallengeTaskProps) {
  switch (task.entityType) {
    case EntityType.CHALLENGE_TASK_JOURNAL:
      return <JournalChallengeTask />;
    case EntityType.CHALLENGE_TASK_SHARE:
      return <ShareChallengeTask />;
    default:
      return null;
  }
}
