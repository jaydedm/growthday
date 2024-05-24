'use client'

import { Trans } from '@lingui/macro';
import Stack from '@mui/material/Stack';
import { MediaCarousel } from './media-carousel';
import { EntityType } from '@/__generated__/API';
import { useListEntities } from '../../api/entities/list';

export function LearnOutline() {

  const { data: coursesData } = useListEntities({
    filter: {
      type: { eq: EntityType.COURSE },
    },
  });

  const { data: replayData } = useListEntities({
    filter: {
      type: { eq: EntityType.REPLAY },
    },
  });

  const courses = coursesData || [];
  const replays = replayData || [];

  return (
    <Stack spacing={4} direction="column">
        {/* <MediaCarousel
          title={
            <Trans id="learn.continueLearningTitle">Continue Learning</Trans>
          }
          items={recentPlayedEntities}
        /> */}
        <MediaCarousel
          data-testid="courses-carousel"
          path="/learn/courses"
          title={<Trans id="learn.courseTitle">Courses</Trans>}
          items={courses as any}
        />
        <MediaCarousel
          data-testid="replays-carousel"
          path="/learn/replays"
          title={<Trans id="learn.latestClasses">Latest Classes</Trans>}
          items={replays as any}
        />
    </Stack>
  )
}
