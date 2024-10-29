import { ParentEntityItem } from '@/api/entities/types';
import useStableCallback from '@/hooks/use-stable-callback';
import { calculateChallengeStartTime } from '@/app/[lang]/(shell)/learn/utils/challenge-utils';
import { ChallengeProgress } from '@/api/challenges/types';
import dayjs, { Dayjs } from 'dayjs';
import { useEffect, useState } from 'react';
import { Duration } from 'dayjs/plugin/duration';
import { ChallengeDayProgress } from '@/__generated__/API';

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
      startTime: Dayjs;
    }
  | {
      type: ChallengeRestrictionType.NONE | ChallengeRestrictionType.NOT_JOINED;
    };

export function useRestrictionState(
  challenge: ParentEntityItem,
  challengeProgress: ChallengeProgress | null | undefined,
  dayIndex: number,
  dayProgress: ChallengeDayProgress | null | undefined,
  taskIndex: number
) {
  const calculateRestrictionState = useStableCallback(
    (
      challenge: ParentEntityItem,
      challengeProgress: ChallengeProgress | null | undefined,
      dayIndex: number,
      dayProgress: ChallengeDayProgress | null | undefined,
      taskIndex: number
    ): RestrictionState => {
      const { startTime, isInFuture } = calculateChallengeStartTime(challenge);
      const currentTime = dayjs.tz();

      // Challenge premier
      if (isInFuture) {
        return {
          type: ChallengeRestrictionType.NOT_STARTED,
          timeToUnlock: dayjs.duration(
            startTime.add(dayIndex, 'days').diff(currentTime)
          ),
          startTime
        };
      }

      // Challenge is live or ended (evergreen)
      // For these cases, first task is always unlocked - as a preview
      if (dayIndex === 0 && taskIndex === 0) {
        return { type: ChallengeRestrictionType.NONE };
      }

      // Not joined
      if (!challengeProgress || !dayProgress) {
        return { type: ChallengeRestrictionType.NOT_JOINED };
      }

      const dayStartTime = dayjs.utc(dayProgress.startTime).tz();
      if (dayStartTime.isAfter(currentTime)) {
        return {
          type: ChallengeRestrictionType.LOCKED_DAY,
          timeToUnlock: dayjs.duration(dayStartTime.diff(currentTime)),
          startTime: dayStartTime
        };
      }

      return { type: ChallengeRestrictionType.NONE };
    }
  );

  const [restrictionState, setRestrictionState] = useState<RestrictionState>(
    () =>
      calculateRestrictionState(
        challenge,
        challengeProgress,
        dayIndex,
        dayProgress,
        taskIndex
      )
  );

  useEffect(() => {
    const updateState = () => {
      const newState = calculateRestrictionState(
        challenge,
        challengeProgress,
        dayIndex,
        dayProgress,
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
  }, [
    calculateRestrictionState,
    challenge,
    challengeProgress,
    dayIndex,
    dayProgress,
    taskIndex
  ]);

  return restrictionState;
}
