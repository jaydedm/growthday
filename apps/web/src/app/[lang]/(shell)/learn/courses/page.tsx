import { EntityType } from '@/__generated__/API';
import {
  browseEntitiesInfiniteQueryFn,
  BrowseEntitiesOptions,
  getBrowseEntitiesInfiniteQueryKey
} from '@/api/entities/browse-entities';
import { PageLayout } from '@/components/layouts/page-layout';
import { getEntitlements } from '@/entitlements/server/get-entitlements';
import { getI18nServer } from '@/i18n/server/i18n-server';
import { getServerGraphqlClient } from '@/libs/amplify/server';
import { getServerQueryClient } from '@/libs/react-query/server';
import { PageProps } from '@/types';
import { Trans } from '@lingui/macro';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { Suspense } from 'react';
import { EntityGrid } from '../components/entities/entity-grid';
import { GridSkeleton } from '../components/entities/skeleton-grid';

export default async function CoursesPage(
  props: PageProps & {
    params?: { lang?: string };
  }
) {
  const lang = props.params?.lang || 'en';
  await getI18nServer(lang);
  const graphqlClient = await getServerGraphqlClient();
  const queryClient = getServerQueryClient();
  const { userEntitlements } = await getEntitlements();

  const ENTITY_TYPE = EntityType.COURSE;
  const options: BrowseEntitiesOptions = {
    sortField: 'publishAt',
    sortDirection: 'DESC',
    numResults: 16,
    userEntitlements
  };

  queryClient.prefetchInfiniteQuery({
    initialPageParam: 0,
    queryKey: getBrowseEntitiesInfiniteQueryKey(ENTITY_TYPE, options),
    queryFn: browseEntitiesInfiniteQueryFn(graphqlClient, ENTITY_TYPE, options)
  });

  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <PageLayout
        PageTitleProps={{
          title: <Trans id="learn.coursesTitle">Courses</Trans>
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
          <EntityGrid
            entityType={ENTITY_TYPE}
            options={options}
            EmptyStateProps={{
              title: <Trans id="events.emptyStateTitle">No courses found</Trans>
            }}
          />
        </Suspense>
      </PageLayout>
    </HydrationBoundary>
  );
}
