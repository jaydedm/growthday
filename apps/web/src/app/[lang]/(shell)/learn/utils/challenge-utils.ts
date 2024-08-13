import { EntityImageType } from '@/__generated__/API';
import { ChallengeProgress, ListChallengeItem } from '@/api/challenges/types';
import { findEntityImages } from '@/utils/find-entity';
import { getEntityPath } from '@/utils/get-entity-path';
import dayjs from 'dayjs';
import compact from 'lodash-es/compact';
import sumBy from 'lodash-es/sumBy';

export function challengeUtils(
  entity: ListChallengeItem,
  challengeProgress?: ChallengeProgress
) {
  const secondsToStart = dayjs.tz(entity.startTime).diff(dayjs(), 'seconds');
  const isInFuture = secondsToStart > 0;

  const totalDaysCount = entity.children?.entities?.length || 0;

  const progressDays = compact(challengeProgress?.children);
  const progressTasks = compact(progressDays.flatMap((day) => day?.children));

  const completedTasksCount =
    sumBy(progressTasks, (task) => (task.completeTime ? 1 : 0)) || 0;

  const progressInPercentage =
    progressTasks.length > 0
      ? (completedTasksCount / progressTasks.length) * 100
      : 0;

  const image =
    findEntityImages(
      entity,
      EntityImageType.PORTRAIT,
      EntityImageType.TITLE,
      EntityImageType.LANDSCAPE,
      EntityImageType.THUMBNAIL,
      EntityImageType.BACKGROUND
    )[0] || entity.images[0];

  const href = entity
    ? getEntityPath(
        entity,
        challengeProgress ? { ref: challengeProgress.id } : {}
      )
    : undefined;

  /**
   * - If `challengeProgress.completeTime` is defined, it is returned.
   * - Otherwise, if the `challengeProgress.endTime` has passed, it is returned as the completion time.
   * - If neither condition is met, or if `challengeProgress` is not available, `null` is returned.
   */
  const completeOrEndTime = challengeProgress
    ? challengeProgress.completeTime ||
      (dayjs(challengeProgress.endTime).isBefore(dayjs())
        ? challengeProgress.endTime
        : null)
    : null;

  return {
    secondsToStart,
    isInFuture,
    totalDaysCount,
    progressDays,
    progressTasks,
    completedTasksCount,
    totalTasksCount: progressTasks.length,
    progressInPercentage,
    image,
    href,
    isComplete: Boolean(completeOrEndTime),
    completeOrEndTime
  };
}
