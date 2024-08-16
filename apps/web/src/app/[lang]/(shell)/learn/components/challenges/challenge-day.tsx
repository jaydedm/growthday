import React, { useMemo } from 'react';
import { Box } from '@mui/material';
import { EntityItem, ParentEntityItem } from '@/api/entities/types';
import { ChallengeTask } from './challenge-task';
import { sortBy } from 'lodash-es';
import { ChallengeDaysProps } from './challenge-days';
import { ChallengeProgress } from '@/api/challenges/types';

export type ChallengeDayProps = {
  day: ParentEntityItem['children']['entities'][number];
  dayIndex: number;
  challenge: ParentEntityItem;
  challengeProgress: ChallengeProgress | null | undefined;
} & Pick<ChallengeDaysProps, 'handleJoin'>;

export function ChallengeDay({
  day,
  handleJoin,
  dayIndex,
  challenge,
  challengeProgress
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
          challengeProgress={challengeProgress}
        />
      ))}
    </Box>
  );
}
