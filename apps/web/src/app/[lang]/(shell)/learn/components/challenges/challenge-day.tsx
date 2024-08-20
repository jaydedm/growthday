import React, { useMemo } from 'react';
import { Box } from '@mui/material';
import { EntityItem, ParentEntityItem } from '@/api/entities/types';
import { ChallengeTask } from './challenge-task';
import { keyBy, sortBy } from 'lodash-es';
import { ChallengeDaysProps } from './challenge-days';
import { ChallengeProgress } from '@/api/challenges/types';
import { ChallengeDayProgress } from '@/__generated__/API';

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
  const sortedTasks = useMemo(
    () => sortBy(day.children.entities, (child) => child.order),
    [day.children.entities]
  );

  const taskProgressMap = useMemo(
    () => keyBy(dayProgress?.children, 'entityId'),
    [dayProgress?.children]
  );

  return (
    <Box>
      {sortedTasks.map((task, taskIndex) => (
        <ChallengeTask
          key={task.slugId}
          day={day}
          task={task as EntityItem}
          taskIndex={taskIndex}
          dayIndex={dayIndex}
          handleJoin={handleJoin}
          challenge={challenge}
          challengeProgress={challengeProgress}
          taskProgress={taskProgressMap[task.slugId]}
        />
      ))}
    </Box>
  );
}
