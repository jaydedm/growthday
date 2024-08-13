'use client';

import { ChallengeProgress, ListChallengeItem } from '@/api/challenges/types';
import { useGetSocialProof } from '@/api/social-proof/read';
import { ChallengeCoin } from './challenge-coin';
import { challengeUtils } from '../../utils/challenge-utils';
import { useCurrentLocale } from '@/i18n';
import { formatDuration } from '@/utils/format-duration';
import { formatNumber } from '@/utils/format-number';
import { absoluteFill } from '@/utils/styles';
import { Plural, Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import { Box } from '@mui/material';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { TypographyEllipsis } from '@/components/typography-ellipsis';
import { AspectRatio } from '@/components/aspect-ratio';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import Image from 'next/image';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import dayjs from 'dayjs';

export type ChallengeCardProps = {
  entity: ListChallengeItem;
  progress?: ChallengeProgress;
};

export function ChallengeCard({ entity, progress }: ChallengeCardProps) {
  const { i18n } = useLingui();
  const locale = useCurrentLocale();
  const { data: socialProof } = useGetSocialProof(entity.slugId);
  const {
    image,
    href,
    completedTasksCount,
    progressTasks,
    progressInPercentage,
    totalDaysCount,
    totalTasksCount,
    isInFuture,
    secondsToStart,
    isComplete,
    completeOrEndTime
  } = challengeUtils(entity, progress);

  return (
    <Card sx={{ backgroundColor: 'grey.800' }}>
      <CardActionArea href={href ?? ''}>
        <AspectRatio ratio={[3, 4]} sx={{ flexShrink: 0 }}>
          {image && (
            <Image
              fill
              style={{ objectFit: 'cover' }}
              src={image.url}
              alt={entity.title}
            />
          )}
          <Box
            sx={[
              absoluteFill,
              {
                background:
                  'linear-gradient(180deg, rgba(0, 0, 0, 0) 35%, rgba(0, 0, 0, 0.8) 85%)'
              }
            ]}
          />
          <Stack
            direction="column"
            spacing={1}
            width="100%"
            sx={{
              alignItems: 'center',
              textAlign: 'center',
              position: 'absolute',
              left: 0,
              bottom: 0,
              padding: 2
            }}
          >
            <TypographyEllipsis
              variant="h5"
              lineHeight="1.2"
              letterSpacing="-0.5px"
              fontWeight={900}
              rows={3}
              textTransform="uppercase"
              color="common.white"
            >
              {entity.title}
            </TypographyEllipsis>
            {!progress && (
              // This block renders when there is no progress on the challenge
              <Stack whiteSpace="nowrap" justifyContent="center" spacing={2}>
                {/* Display the total number of days for the challenge */}
                <Typography variant="caption" color="grey.300">
                  <AccessTimeIcon
                    sx={{ fontSize: 15, verticalAlign: 'text-top' }}
                  />{' '}
                  <Plural
                    id="challenge.daysCount"
                    value={totalDaysCount}
                    other="# days"
                    one="# day"
                  />
                </Typography>
                {/* Display the number of participants who have joined the challenge */}
                <Typography variant="caption" color="grey.300">
                  <PersonOutlineOutlinedIcon
                    sx={{ fontSize: 15, verticalAlign: 'text-top' }}
                  />{' '}
                  <Trans id="challenge.joinedCount">
                    {formatNumber(socialProof?.joinCount ?? 0, locale)} joined
                  </Trans>
                </Typography>
              </Stack>
            )}

            {isInFuture && (
              // This block renders when the challenge will start in the future
              <Stack whiteSpace="nowrap" justifyContent="center">
                {/* Display the time remaining until the challenge unlocks */}
                <Typography variant="caption" color="secondary.light">
                  <LockOutlinedIcon
                    sx={{ fontSize: 15, verticalAlign: 'text-top' }}
                  />{' '}
                  <Trans id="challenge.locked">
                    Unlocks in {formatDuration(secondsToStart, locale)}
                  </Trans>
                </Typography>
              </Stack>
            )}

            {progress &&
              !isInFuture &&
              (isComplete ? (
                // This block renders when the challenge is completed
                <Stack whiteSpace="nowrap" justifyContent="center" spacing={2}>
                  {/* Display the number of coins earned for completing the challenge */}
                  <Typography variant="caption" color="grey.300">
                    <ChallengeCoin />{' '}
                    <Trans id="challenge.coinsCountOnly">
                      {progress.coinsEarned} coins
                    </Trans>
                  </Typography>
                  {/* Display the date when the challenge was completed */}
                  <Typography variant="caption" color="grey.300">
                    <AccessTimeIcon
                      sx={{ fontSize: 15, verticalAlign: 'text-top' }}
                    />{' '}
                    <Trans id="challenge.completedTime">
                      Completed{' '}
                      {dayjs.tz(completeOrEndTime).format('MMM DD, YYYY')}
                    </Trans>
                  </Typography>
                </Stack>
              ) : (
                // This block renders when the challenge is active but not yet completed
                <Stack whiteSpace="nowrap" justifyContent="center" spacing={2}>
                  {/* Display the number of tasks completed out of the total */}
                  <Typography variant="caption" color="grey.300">
                    {completedTasksCount > 0 ? (
                      <CheckCircleIcon
                        sx={{ fontSize: 15, verticalAlign: 'text-top' }}
                      />
                    ) : (
                      <CheckCircleOutlinedIcon
                        sx={{ fontSize: 15, verticalAlign: 'text-top' }}
                      />
                    )}{' '}
                    <Trans id="challenge.tasksCount">
                      {completedTasksCount}/{totalTasksCount} tasks
                    </Trans>
                  </Typography>
                  {/* Display the number of coins earned out of the total */}
                  <Typography variant="caption" color="grey.300">
                    <ChallengeCoin />{' '}
                    <Trans id="challenge.coinsCount">
                      {progress.coinsEarned}/{totalDaysCount} coins
                    </Trans>
                  </Typography>
                </Stack>
              ))}

            {progress && (
              // This block renders the progress bar for the challenge if there is progress
              <Stack
                whiteSpace="nowrap"
                width="100%"
                alignItems="center"
                justifyContent="space-between"
              >
                {/* Render a linear progress bar showing the percentage of tasks completed */}
                <LinearProgress
                  sx={{
                    width: '100%',
                    backgroundColor: 'grey.500',
                    borderRadius: 1,
                    flex: 1
                  }}
                  variant="determinate"
                  aria-label={i18n.t({
                    id: 'challenge.progressAriaLabel',
                    message:
                      '{completedTasksCount} out of {totalTasksCount} tasks completed',
                    values: {
                      totalTasksCount,
                      completedTasksCount
                    }
                  })}
                  value={progressInPercentage}
                  color={
                    completedTasksCount === progressTasks.length
                      ? 'success'
                      : 'secondary'
                  }
                />
                {isComplete && (
                  // Display the number of tasks completed out of the total when the challenge is complete
                  <Typography variant="caption" color="grey.300">
                    <Trans id="challenge.tasksCountOnly">
                      {completedTasksCount}/{totalTasksCount}
                    </Trans>
                  </Typography>
                )}
              </Stack>
            )}
          </Stack>
        </AspectRatio>
      </CardActionArea>
    </Card>
  );
}
