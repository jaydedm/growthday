import { ParentEntityItem } from '@/api/entities/types';
import useStableCallback from '@/hooks/use-stable-callback';
import { challengeUtils } from '@/app/[lang]/(shell)/learn/utils/challenge-utils';
import { ChallengeProgress, ListChallengeItem } from '@/api/challenges/types';
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { Duration } from 'dayjs/plugin/duration';

export enum ChallengeRestrictionType {
  NOT_STARTED = 'NOT_STARTED',
  NOT_JOINED = 'NOT_JOINED',
  LOCKED_DAY = 'LOCKED_DAY',
  NONE = 'NONE'
}
type RestrictionState =
  | {
      type:
        | ChallengeRestrictionType.NOT_STARTED
        | ChallengeRestrictionType.LOCKED_DAY;
      timeToUnlock: Duration;
    }
  | {
      type: ChallengeRestrictionType.NONE | ChallengeRestrictionType.NOT_JOINED;
    };

export function useRestrictionState(
  challenge: ParentEntityItem,
  progress: ChallengeProgress | null | undefined,
  dayIndex: number,
  taskIndex: number
) {
  const calculateRestrictionState = useStableCallback(
    (
      challenge: ParentEntityItem,
      progress: ChallengeProgress | null | undefined,
      dayIndex: number,
      taskIndex: number
    ): RestrictionState => {
      const { secondsToStart } = challengeUtils(challenge as ListChallengeItem);
      const startTime = dayjs.tz().add(secondsToStart, 'second');
      const currentTime = dayjs.tz();
      const validUntil = dayjs.utc(challenge.validUntil).tz();

      // Challenge premier
      if (currentTime.isBefore(startTime)) {
        return {
          type: ChallengeRestrictionType.NOT_STARTED,
          timeToUnlock: dayjs.duration(
            startTime.add(dayIndex, 'days').diff(currentTime)
          )
        };
      }

      // Challenge is live or ended (evergreen)
      // For these cases, first task is always unlocked - as a preview
      if (dayIndex === 0 && taskIndex === 0) {
        return { type: ChallengeRestrictionType.NONE };
      }

      // Not joined
      if (!progress) {
        return { type: ChallengeRestrictionType.NOT_JOINED };
      }

      // Check if the challenge is currently live
      if (currentTime.isAfter(startTime) && currentTime.isBefore(validUntil)) {
        const daysSinceStart = currentTime.diff(startTime, 'day');

        // Unlock days till the current challenge day
        if (dayIndex <= daysSinceStart) {
          return { type: ChallengeRestrictionType.NONE };
        } else {
          const dayUnlockTime = startTime.add(dayIndex, 'day');
          return {
            type: ChallengeRestrictionType.LOCKED_DAY,
            timeToUnlock: dayjs.duration(dayUnlockTime.diff(currentTime))
          };
        }
      } else {
        // Challenge is ended (evergreen) now, can be joined anytime
        const userJoinTime = dayjs.utc(progress.startTime).tz();
        const daysSinceJoined = currentTime.diff(userJoinTime, 'day');
        // Unlock days one by one, relative to when user started the challenge
        if (dayIndex <= daysSinceJoined) {
          return { type: ChallengeRestrictionType.NONE };
        } else {
          const dayUnlockTime = userJoinTime.add(dayIndex, 'day');
          return {
            type: ChallengeRestrictionType.LOCKED_DAY,
            timeToUnlock: dayjs.duration(dayUnlockTime.diff(currentTime))
          };
        }
      }
    }
  );

  const [restrictionState, setRestrictionState] = useState<RestrictionState>(
    () => calculateRestrictionState(challenge, progress, dayIndex, taskIndex)
  );

  useEffect(() => {
    const updateState = () => {
      const newState = calculateRestrictionState(
        challenge,
        progress,
        dayIndex,
        taskIndex
      );
      setRestrictionState(newState);

      // If challenge is set to unlock in future, recalculate state when unlocked
      if (
        newState.type === ChallengeRestrictionType.LOCKED_DAY ||
        newState.type === ChallengeRestrictionType.NOT_STARTED
      ) {
        const nextUpdateIn = newState.timeToUnlock;
        return setTimeout(updateState, nextUpdateIn.asMilliseconds());
      }
    };

    const timer = updateState();

    return () => {
      timer && clearTimeout(timer);
    };
  }, [calculateRestrictionState, challenge, dayIndex, progress, taskIndex]);

  return restrictionState;
}
