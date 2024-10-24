import { ChallengeDayProgress } from '@/__generated__/API';
import { ChallengeProgress } from '@/api/challenges/types';
import { EntityItem, ParentEntityItem } from '@/api/entities/types';
import { Box } from '@mui/material';
import { keyBy } from 'lodash-es';
import { useMemo } from 'react';
import { getSortedChallengeTasks } from '../../utils/challenge-utils';
import { ChallengeDaysProps } from './challenge-days';
import { ChallengeTask } from './challenge-task';

export type ChallengeDayProps = {
  day: ParentEntityItem['children']['entities'][number];
  dayIndex: number;
  challenge: ParentEntityItem;
  challengeProgress: ChallengeProgress | null | undefined;
  dayProgress: ChallengeDayProgress | null | undefined;
} & Pick<ChallengeDaysProps, 'handleJoin'>;

export function ChallengeDay({
  day,
  handleJoin,
  dayIndex,
  challenge,
  challengeProgress,
  dayProgress
}: ChallengeDayProps) {
  const sortedTasks = useMemo(() => getSortedChallengeTasks(day), [day]);

  const taskProgressMap = useMemo(
    () => keyBy(dayProgress?.children, 'entityId'),
    [dayProgress?.children]
  );

  return (
    <Box>
      {sortedTasks.map((task, taskIndex) => (
        <ChallengeTask
          key={task.id}
          challenge={challenge}
          challengeProgress={challengeProgress}
          // Cast required due to missing unrrelated fields in entity
          task={task as unknown as EntityItem}
          taskIndex={taskIndex}
          taskProgress={taskProgressMap[task.id]}
          day={day}
          dayIndex={dayIndex}
          dayProgress={dayProgress}
          handleJoin={handleJoin}
        />
      ))}
    </Box>
  );
}
