import { EntityType } from '@/__generated__/API';
import {
  browseEntitiesInfiniteQueryFn,
  BrowseEntitiesOptions,
  getBrowseEntitiesInfiniteQueryKey
} from '@/api/entities/browse-entities';
import { PageLayout } from '@/components/layouts/page-layout';
import { getI18nServer } from '@/i18n/server';
import { getServerGraphqlClient } from '@/libs/amplify/server';
import { getServerQueryClient } from '@/libs/react-query/server';
import { PageProps } from '@/types';
import { Trans } from '@lingui/macro';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { Suspense } from 'react';
import { EntityGrid } from '../../../components/entities/entity-grid';
import { GridSkeleton } from '../../../components/entities/skeleton-grid';
import { getEntitlements } from '@/entitlements/server/get-entitlements';

export default async function TagBrowsePage(
  props: PageProps<{ tag: [string]; params?: { lang?: string } }>
) {
  const { userEntitlements } = await getEntitlements();
  const tags = props.params.tag;
  const lang = props.params?.lang || 'en';
  await getI18nServer(lang);
  const graphqlClient = await getServerGraphqlClient();
  const queryClient = getServerQueryClient();

  const ENTITY_TYPE = EntityType.REPLAY;
  const options: BrowseEntitiesOptions = {
    tags,
    sortField: 'publishAt',
    sortDirection: 'DESC',
    numResults: 24,
    userEntitlements
  };
  // Masterclasses shelf
  queryClient.prefetchInfiniteQuery({
    initialPageParam: 0,
    queryKey: getBrowseEntitiesInfiniteQueryKey(ENTITY_TYPE, options),
    queryFn: browseEntitiesInfiniteQueryFn(graphqlClient, ENTITY_TYPE, options)
  });

  const getTitle = () => {
    switch (tags[0]) {
      case 'audio':
        return (
          <Trans id="learn.audioReplaysTitle">
            Audio Replays
          </Trans>
        );
      case 'chpc':
        return (
          <Trans id="learn.chpcReplaysTitle">
            CHPC Replays
          </Trans>
        );
      case 'clarity':
        return (
          <Trans id="learn.clarityReplaysTitle">
            Clarity Replays
          </Trans>
        );
      case 'courage':
        return (
          <Trans id="learn.courageReplaysTitle">
            Courage Replays
          </Trans>
        );
      case 'energy':
        return (
          <Trans id="learn.energyReplaysTitle">
            Energy Replays
          </Trans>
        );
      case 'influence':
        return (
          <Trans id="learn.influenceReplaysTitle">
            Influence Replays
          </Trans>
        );
      case 'most popular':
        return (
          <Trans id="learn.mostPopularReplaysTitle">
            Most Popular Replays
          </Trans>
        );
      case 'necessity':
        return (
          <Trans id="learn.necessityReplaysTitle">
            Necessity Replays
          </Trans>
        );
      case 'productivity':
        return (
          <Trans id="learn.productivityReplaysTitle">
            Productivity Replays
          </Trans>
        );
      case 'ultra':
        return (
          <Trans id="learn.ultraReplaysTitle">
            Ultra Replays
          </Trans>
        );
      default:
        return (
          <Trans id="learn.replaysTitle">
            Replays
          </Trans>
        );
    }
  };

  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <PageLayout
        PageTitleProps={{
          title: getTitle()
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
              title: <Trans id="replays.emptyStateTitle">No replays found</Trans>
            }}
          />
        </Suspense>
      </PageLayout>
    </HydrationBoundary>
  );
}
