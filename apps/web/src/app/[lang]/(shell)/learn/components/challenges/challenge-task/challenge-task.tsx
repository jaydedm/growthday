import { AspectRatio } from '@/components/aspect-ratio';
import React, { useMemo } from 'react';
import { Card, CardContent, Typography } from '@mui/material';
import { RenderHTML } from '@/libs/editor/html';
import { EntityPlayback } from '../../playback/entity-playback';
import { ChallengeDayProps } from '../challenge-day';
import { EntityItem } from '@/api/entities/types';
import { ChallengeTaskProgress, EntityImageType } from '@/__generated__/API';
import { findEntityImages } from '@/utils/find-entity';
import Image from 'next/image';
import { RestrictChallengeTask } from '../restrict-challenge-task';
import { Trans } from '@lingui/macro';
import { CustomChallengeTask } from '@/app/[lang]/(shell)/learn/components/challenges/challenge-task/custom-challenge-task';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { CompleteChallengeTask } from '@/app/[lang]/(shell)/learn/components/challenges/complete-challenge-task';
import { CheckCircleOutlined, CheckCircle } from '@mui/icons-material';
import { isChallengeComplete } from '../../../utils/challenge-utils';

export type ChallengeTaskProps = {
  task: EntityItem;
  taskIndex: number;
  dayIndex: number;
  taskProgress: ChallengeTaskProgress | null | undefined;
} & Pick<
  ChallengeDayProps,
  'handleJoin' | 'challenge' | 'challengeProgress' | 'day' | 'dayProgress'
>;

export function ChallengeTask({
  challenge,
  challengeProgress,
  task,
  taskIndex,
  taskProgress,
  handleJoin,
  dayIndex,
  dayProgress,
  day
}: ChallengeTaskProps) {
  const image = useMemo(
    () => findEntityImages(task, EntityImageType.BANNER)[0],
    [task]
  );

  const taskNumber = taskIndex + 1;
  const isCompleted = !!taskProgress?.completeTime;

  const { isComplete: isChallengeReadOnly } =
    isChallengeComplete(challengeProgress);

  return (
    <Card sx={{ mb: 3, position: 'relative' }}>
      <RestrictChallengeTask
        challenge={challenge}
        challengeProgress={challengeProgress}
        dayIndex={dayIndex}
        dayProgress={dayProgress}
        taskIndex={taskIndex}
        onJoin={handleJoin}
      >
        <CardContent>
          <Typography
            variant="caption"
            color="text.secondary"
            gutterBottom
            component={'p'}
          >
            <Trans id="challenge.task.number-label">Task {taskNumber}</Trans>
          </Typography>
          <Stack alignItems={'center'} justifyContent={'space-between'} mb={2}>
            <Stack direction={'row'} alignItems={'center'}>
              {isCompleted ? (
                <CheckCircle color={'success'} />
              ) : (
                <CheckCircleOutlined color={'disabled'} />
              )}
              <Typography variant="subtitle2">{task.title}</Typography>
            </Stack>
            {!!challengeProgress && (
              <CompleteChallengeTask
                day={day}
                task={task}
                isCompleted={isCompleted}
                challengeProgress={challengeProgress}
                disabled={isChallengeReadOnly}
              />
            )}
          </Stack>
          {task.description && (
            <Box mb={2}>
              <RenderHTML>{task.description}</RenderHTML>
            </Box>
          )}
          {image && (
            <AspectRatio ratio={[image.width ?? 0, image.height ?? 0]}>
              <Image src={image.url} fill alt={task.title} />
            </AspectRatio>
          )}
          <EntityPlayback entity={task as EntityItem} />
          {!!challengeProgress && (
            <Box mt={2}>
              <CustomChallengeTask
                day={day}
                task={task}
                taskProgress={taskProgress}
                challengeProgress={challengeProgress}
                challenge={challenge}
                isChallengeReadOnly={isChallengeReadOnly}
              />
            </Box>
          )}
        </CardContent>
      </RestrictChallengeTask>
    </Card>
  );
}
