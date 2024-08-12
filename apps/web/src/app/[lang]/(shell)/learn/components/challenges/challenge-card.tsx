'use client';

import { EntityImageType } from '@/__generated__/API';
import { ChallengeProgress, ListChallengeItem } from '@/api/challenges/types';
import { useGetSocialProof } from '@/api/social-proof/read';
import { useCurrentLocale } from '@/i18n';
import { formatNumber } from '@/utils/format-number';
import { absoluteFill } from '@/utils/styles';
import { Plural, Trans } from '@lingui/macro';
import { Box } from '@mui/material';
import { yellow } from '@mui/material/colors';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { TypographyEllipsis } from '@/components/typography-ellipsis';
import { findEntityImages } from '@/utils/find-entity';
import { getEntityPath } from '@/utils/get-entity-path';
import { AspectRatio } from '@/components/aspect-ratio';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import sumBy from 'lodash-es/sumBy';
import compact from 'lodash-es/compact';
import Image from 'next/image';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import StarRoundedIcon from '@mui/icons-material/StarRounded';

export type ChallengeCardProps = {
  entity: ListChallengeItem;
  progress?: ChallengeProgress;
};

export function ChallengeCard({ entity, progress }: ChallengeCardProps) {
  const locale = useCurrentLocale();
  const { data: socialProof } = useGetSocialProof(entity.slugId);
  const entityImage =
    findEntityImages(
      entity,
      EntityImageType.PORTRAIT,
      EntityImageType.TITLE,
      EntityImageType.LANDSCAPE,
      EntityImageType.THUMBNAIL,
      EntityImageType.BACKGROUND
    )[0] || entity.images[0];

  const href = entity
    ? getEntityPath(entity, progress ? { ref: progress.id } : {})
    : undefined;
  const numberOfDays = entity.children?.entities?.length;

  const days = compact(progress?.children);
  const tasks = compact(days.flatMap((day) => day?.children));
  const completedTasksCount = sumBy(tasks, (task) => Number(task.completeTime));
  const coinsEarnedCount = sumBy(tasks, (task) => Number(task.completeTime));

  return (
    <Card sx={{ backgroundColor: 'grey.800' }}>
      <CardActionArea href={href ?? ''}>
        <AspectRatio ratio={[3, 4]} sx={{ flexShrink: 0 }}>
          {entityImage && (
            <Image
              fill
              style={{ objectFit: 'cover' }}
              src={entityImage.url}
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
            <Stack justifyContent="center" spacing={2}>
              {progress ? (
                <>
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
                      {completedTasksCount}/{tasks.length} tasks
                    </Trans>
                  </Typography>
                  <Typography variant="caption" color="grey.300">
                    <Box
                      component="span"
                      sx={{
                        backgroundColor: yellow[600],
                        padding: '2px',
                        borderRadius: '50%',
                        display: 'inline-flex'
                      }}
                    >
                      <StarRoundedIcon
                        viewBox="2 2 20 20"
                        sx={{
                          borderRadius: 'inherit',
                          fontSize: 10,
                          verticalAlign: 'text-top',
                          backgroundColor: 'rgba(0,0,0,0.3)'
                        }}
                      />
                    </Box>{' '}
                    <Trans id="challenge.coinsCount">
                      {coinsEarnedCount}/{days.length} coins
                    </Trans>
                  </Typography>
                </>
              ) : (
                <>
                  <Typography variant="caption" color="grey.300">
                    <AccessTimeIcon
                      sx={{ fontSize: 15, verticalAlign: 'text-top' }}
                    />{' '}
                    <Plural
                      id="challenge.daysCount"
                      value={numberOfDays}
                      other="# days"
                      one="# day"
                    />
                  </Typography>
                  <Typography variant="caption" color="grey.300">
                    <PersonOutlineOutlinedIcon
                      sx={{ fontSize: 15, verticalAlign: 'text-top' }}
                    />{' '}
                    <Trans id="challenge.joinedCount">
                      {formatNumber(socialProof?.joinCount ?? 0, locale)} joined
                    </Trans>
                  </Typography>
                </>
              )}
            </Stack>
            {progress && (
              <LinearProgress
                sx={{
                  width: '100%',
                  backgroundColor: 'grey.500',
                  borderRadius: 1
                }}
                variant="determinate"
                value={20}
                color="secondary"
              />
            )}
          </Stack>
        </AspectRatio>
      </CardActionArea>
    </Card>
  );
}
