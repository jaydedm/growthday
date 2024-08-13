import React, { useMemo } from 'react';
import { Box } from '@mui/material';
import { ChallengeDayProgress } from '@/__generated__/API';
import { EntityItem, ParentEntityItem } from '@/api/entities/types';
import { ChallengeTask } from './challenge-task';
import { sortBy } from 'lodash-es';
import { ChallengeDaysProps } from './challenge-days';

export type ChallengeDayProps = {
  day: ParentEntityItem['children']['entities'][number];
  progress: ChallengeDayProgress | null;
  isJoined: boolean;
  dayIndex: number;
  challenge: ParentEntityItem;
} & Pick<ChallengeDaysProps, 'handleJoin'>;

export function ChallengeDay({
  day,
  handleJoin,
  isJoined,
  dayIndex,
  challenge
}: ChallengeDayProps) {
  const sortedTasks = useMemo(
    () => sortBy(day.children.entities, (child) => child.order),
    [day.children.entities]
  );

  return (
    <Box>
      {sortedTasks.map((task, taskIndex) => (
        <ChallengeTask
          key={task.slugId}
          task={task as EntityItem}
          taskIndex={taskIndex}
          dayIndex={dayIndex}
          handleJoin={handleJoin}
          challenge={challenge}
          isJoined={isJoined}
        />
      ))}
    </Box>
  );
}
