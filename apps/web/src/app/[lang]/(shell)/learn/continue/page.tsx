import { getCurrentUserServer } from '@/actions/get-current-user-server';
import { listRecentlyPlayed } from '@/app/[lang]/(shell)/learn/api/recently-played/list-recently-played';
import { RecentlyPlayedGrid } from '../components/recently-played/recently-played-grid';
import { PageLayout } from '@/components/layouts/page-layout';
import { getI18nServer } from '@/i18n/server/i18n-server';
import { getServerGraphqlClient } from '@/libs/amplify/server';
import { getServerQueryClient } from '@/libs/react-query/server';
import { PageProps } from '@/types';
import { Trans } from '@lingui/macro';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { GridSkeleton } from '../components/entities/skeleton-grid';

export default async function ContinueLearningPage(
  props: PageProps & {
    params?: { lang?: string };
  }
) {
  const user = await getCurrentUserServer();

  if (!user) {
    redirect('/learn');
    return null;
  }

  const lang = props.params?.lang || 'en';
  await getI18nServer(lang);
  const graphqlClient = await getServerGraphqlClient();
  const queryClient = getServerQueryClient();

  queryClient.prefetchInfiniteQuery(
    listRecentlyPlayed(graphqlClient, user.id, 50)
  );

  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <PageLayout
        PageTitleProps={{
          title: (
            <Trans id="learn.continueLearningTitle">Continue Learning</Trans>
          )
        }}
        PageBreadcrumbsProps={{
          breadcrumbs: [
            {
              label: <Trans id="learn.title">Learn</Trans>,
              href: '/learn'
            }
          ]
        }}
      >
        <Suspense fallback={<GridSkeleton skeletonAspectRatio={[16, 9]} />}>
          <RecentlyPlayedGrid />
        </Suspense>
      </PageLayout>
    </HydrationBoundary>
  );
}
