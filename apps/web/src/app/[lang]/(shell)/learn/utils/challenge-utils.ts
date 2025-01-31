import { EntityImageType } from '@/__generated__/API';
import { ChallengeProgress, ListChallengeItem } from '@/api/challenges/types';
import { ParentEntityItem } from '@/api/entities/types';
import { findEntityImages } from '@/utils/find-entity';
import { getEntityPath } from '@/utils/get-entity-path';
import dayjs from 'dayjs';
import { sortBy } from 'lodash-es';
import compact from 'lodash-es/compact';
import sumBy from 'lodash-es/sumBy';

/**
 * Determines if the challenge is complete based on the progress.
 * @param challengeProgress - The progress of the challenge.
 * @returns An object indicating whether the challenge is complete and the completion time or end time.
 */
export function isChallengeComplete(
  challengeProgress?: ChallengeProgress | null | undefined
) {
  if (!challengeProgress) {
    return { isComplete: false, completionTime: null };
  }

  const completionTime =
    challengeProgress.completeTime ||
    (dayjs(challengeProgress.endTime).isBefore(dayjs())
      ? challengeProgress.endTime
      : null);

  return {
    isComplete: Boolean(completionTime),
    completionTime
  };
}

/**
 * Determines if the challenge is live based on the `startTime` and `validUntil`.
 * @param challenge - The challenge entity.
 * @returns An object indicating whether the challenge is live
 */
export function isChallengeLive(challenge: ParentEntityItem) {
  const currentTime = dayjs.tz();
  const startTime = dayjs.utc(challenge.startTime).tz();
  const validUntil = dayjs.utc(challenge.validUntil).tz();
  return {
    isLive: currentTime.isAfter(startTime) && currentTime.isBefore(validUntil)
  };
}

/**
 * Determines if the challenge is evergreen based on `validUntil`.
 * @param challenge - The challenge entity.
 * @returns An object indicating whether the challenge is ended
 */
export function isChallengeEvergreen(challenge: ParentEntityItem) {
  const currentTime = dayjs.tz();
  const validUntil = dayjs.utc(challenge.validUntil).tz();
  return {
    isEvergreen: currentTime.isAfter(validUntil)
  };
}

/**
 * Generates the path for the challenge entity.
 * @param entity - The challenge entity.
 * @param challengeProgress - The progress of the challenge.
 * @returns The path (href) for the challenge entity.
 */
export function getChallengePath(
  entity: ListChallengeItem | ParentEntityItem,
  challengeProgressId?: ChallengeProgress['id'] | null | undefined
) {
  if (!entity) {
    return { href: undefined };
  }

  const pathParams = challengeProgressId
    ? { ref: challengeProgressId }
    : undefined;

  return { href: getEntityPath(entity, pathParams) };
}

/**
 * Calculates the time in seconds until the challenge starts.
 * @param entity - The challenge entity.
 * @returns An object with the start time, time to start in seconds and whether the challenge is in the future.
 */
export function calculateChallengeStartTime(
  entity: ListChallengeItem | ParentEntityItem
) {
  const startTime = dayjs.utc(entity.startTime).tz();
  const secondsToStart = startTime.diff(dayjs(), 'seconds');
  return { startTime, secondsToStart, isInFuture: secondsToStart > 0 };
}

/**
 * Retrieves the image for the challenge entity.
 * @param entity - The challenge entity.
 * @returns The image associated with the challenge entity.
 */
export function getChallengeImage(
  entity: ListChallengeItem | ParentEntityItem
) {
  if (!Array.isArray(entity.images)) {
    return { image: undefined };
  }

  const primaryImage =
    findEntityImages(
      entity,
      EntityImageType.PORTRAIT,
      EntityImageType.TITLE,
      EntityImageType.LANDSCAPE,
      EntityImageType.THUMBNAIL,
      EntityImageType.BACKGROUND
    )[0] || entity.images[0];

  return { image: primaryImage };
}

/**
 * Calculates various counts related to the challenge's progress.
 * @param entity - The challenge entity.
 * @param challengeProgress - The progress of the challenge.
 * @returns An object with counts of total days, completed tasks, and total tasks.
 */
export function calculateChallengeCounts(
  entity: ListChallengeItem | ParentEntityItem,
  challengeProgress?: ChallengeProgress
) {
  const totalDaysCount = entity.duration || entity.children?.entities?.length || 0;
  const progressDays = compact(challengeProgress?.children);
  const progressTasks = compact(progressDays.flatMap((day) => day?.children));
  const completedTasksCount = sumBy(progressTasks, (task) =>
    task.completeTime ? 1 : 0
  );

  return {
    totalDaysCount,
    progressDays,
    progressTasks,
    completedTasksCount,
    totalTasksCount: progressTasks.length
  };
}

/**
 * Utility function to retrieve all challenge-related information.
 * @param entity - The challenge entity.
 * @param challengeProgress - The progress of the challenge.
 * @returns An object with various challenge-related details.
 */
export function challengeUtils(
  entity: ListChallengeItem | ParentEntityItem,
  challengeProgress?: ChallengeProgress
) {
  return {
    ...calculateChallengeCounts(entity, challengeProgress),
    ...getChallengeImage(entity),
    ...calculateChallengeStartTime(entity),
    ...getChallengePath(entity, challengeProgress?.id),
    ...isChallengeComplete(challengeProgress)
  };
}

/**
 * Sorts the challenge days based on their order.
 *
 * @param challenge - The parent challenge entity containing child days.
 * @returns - An array of sorted challenge days.
 */
export function getSortedChallengeDays(challenge: ParentEntityItem) {
  return sortBy(challenge.children.entities, (challenge) => challenge.order);
}

/**
 * Sorts the challenge tasks for a given day based on their order.
 *
 * @param day - A challenge day entity containing child tasks.
 * @returns - An array of sorted challenge tasks for the given day.
 */
export function getSortedChallengeTasks(
  day: ParentEntityItem['children']['entities'][number]
) {
  return sortBy(day.children.entities, (day) => day.order);
}
