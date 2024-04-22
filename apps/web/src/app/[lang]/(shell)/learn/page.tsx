import { ListEntities } from './graphql/queries/list-entities.generated';
import { PageLayout } from '@/components/layouts/page-layout';
import { fetchGraphqlQuery } from '@/utils/react-query-server';
import Stack from '@mui/material/Stack';
import { MediaCarousel } from './components/media-carousel';
import { Trans } from '@lingui/macro';

export default async function LearnPage() {
  const [courses, replays] = await Promise.all([
    fetchGraphqlQuery(ListEntities, {
      filter: {
        entityType: { eq: 'COURSE' },
      },
    }),
    fetchGraphqlQuery(ListEntities, {
      filter: {
        entityType: { eq: 'REPLAY' },
      },
    }),
  ]);
  return (
    <PageLayout>
      <Stack spacing={4} direction="column">
        <MediaCarousel
          path="/learn/courses"
          title={<Trans id="learn.courseTitle">Courses</Trans>}
          items={courses?.entities?.items}
        />
        <MediaCarousel
          path="/learn/replays"
          title={<Trans id="learn.replayTitle">Replays</Trans>}
          items={replays?.entities?.items}
        />
      </Stack>
    </PageLayout>
  );
}
