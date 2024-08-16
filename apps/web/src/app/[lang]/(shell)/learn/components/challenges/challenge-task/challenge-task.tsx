import React, { useMemo } from 'react';
import { Card, CardContent, Typography } from '@mui/material';
import { RenderHTML } from '@/libs/editor/html';
import { EntityPlayback } from '../../playback/entity-playback';
import { ChallengeDayProps } from '../challenge-day';
import { EntityItem } from '@/api/entities/types';
import { EntityImageType } from '@/__generated__/API';
import { findEntityImages } from '@/utils/find-entity';
import Image from 'next/image';
import { RestrictChallengeTask } from '../restrict-challenge-task';
import { Trans } from '@lingui/macro';
import { CustomChallengeTask } from '@/app/[lang]/(shell)/learn/components/challenges/challenge-task/custom-challenge-task';
import Box from '@mui/material/Box';

export type ChallengeTaskProps = {
  task: EntityItem;
  taskIndex: number;
  dayIndex: number;
} & Pick<ChallengeDayProps, 'handleJoin' | 'challenge' | 'challengeProgress'>;

export function ChallengeTask({
  task,
  taskIndex,
  dayIndex,
  handleJoin,
  challenge,
  challengeProgress
}: ChallengeTaskProps) {
  const image = useMemo(() => {
    const image = findEntityImages(
      task,
      EntityImageType.THUMBNAIL,
      EntityImageType.BACKGROUND
    )[0];

    return image?.url;
  }, [task]);

  const taskNumber = taskIndex + 1;

  return (
    <Card sx={{ mb: 3, position: 'relative' }}>
      <RestrictChallengeTask
        challenge={challenge}
        onJoin={handleJoin}
        dayIndex={dayIndex}
        taskIndex={taskIndex}
        challengeProgress={challengeProgress}
      />
      <CardContent>
        <Typography
          variant="caption"
          color="text.secondary"
          gutterBottom
          component={'p'}
        >
          <Trans id="challenge.task.number-label">Task {taskNumber}</Trans>
        </Typography>
        <Typography variant="h6" gutterBottom>
          {task.title}
        </Typography>
        {task.description && (
          <Box mb={2}>
            <RenderHTML>{task.description}</RenderHTML>
          </Box>
        )}
        {image && <Image fill src={image} alt={task.title} />}
        <EntityPlayback entity={task as EntityItem} />
        <Box mt={2}>
          <CustomChallengeTask task={task} />
        </Box>
      </CardContent>
    </Card>
  );
}
