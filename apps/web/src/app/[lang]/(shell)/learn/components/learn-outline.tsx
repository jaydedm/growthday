'use client'

import { Trans } from '@lingui/macro';
import Stack from '@mui/material/Stack';
import { MediaCarousel } from './media-carousel';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { useQuery } from '@tanstack/react-query';
import { EntityType } from '@/__generated__/API';

export function LearnOutline() {
  const gqlClient = useGraphqlClient();

  const courseQueryVariables = {
    filter: {
      type: { eq: EntityType.COURSE },
    },
  };
  const courseQueryKey = ['courses', courseQueryVariables];
  
  const replayQueryVariables = {
    filter: {
      type: { eq: EntityType.REPLAY },
    },
  };
  const replayQueryKey = ['replays', replayQueryVariables];

  const { data: coursesData } = useQuery({
    queryKey: courseQueryKey,
    queryFn: async () => {
      const { data } = await gqlClient.models.Entity.list({
        filter: {
          type: { eq: EntityType.COURSE },
        },
      });
      return data;
    }
  });

  const { data: replayData } = useQuery({
    queryKey: replayQueryKey,
    queryFn: async () => {
      const { data } = await gqlClient.models.Entity.list({
        filter: {
          type: { eq: 'REPLAY' },
        },
      });
      return data;
    }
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
