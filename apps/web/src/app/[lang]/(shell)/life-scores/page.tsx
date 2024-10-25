import { getCurrentUserServer } from '@/actions/get-current-user-server';
import lifescoresImage from '@/assets/images/lifescores.webp';
import { CarouselSkeleton } from '@/components/carousel/carousel-skeleton';
import { PageLayout } from '@/components/layouts/page-layout';
import { getI18nServer } from '@/i18n/server';
import { getServerGraphqlClient } from '@/libs/amplify/server';
import { getServerQueryClient } from '@/libs/react-query/server';
import { PageProps } from '@/types';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import { Stack, Typography } from '@mui/material';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { Metadata } from 'next';
import { Suspense } from 'react';
import { getRecommendations } from '../learn/api/recommendations/get-recommendations';
import { RecommendationsEntityCarousel } from '../learn/components/entities/recommendations-entity-carousel';
import { getLifescoreHistory } from './api/get-lifescore-history';
import { lifescoreDayRanges } from './assessments/constants/labels';
import { LifescoreHistorySummary } from './components/lifescore-history-summary';

// Note that environment variables cannot be destructured for client-side usage
// due to the way Next.js handles environment variable exposure. Client-side
// environment variables must be explicitly accessed through `process.env`
// with the appropriate `NEXT_PUBLIC_` prefix.
const APP_URL = process.env.NEXT_PUBLIC_APP_URL;

export async function generateMetadata({
  params
}: {
  params: { lang: string };
}): Promise<Metadata> {
  const i18n = await getI18nServer(params.lang);
  const title = i18n.t('life-scores.page-title');
  const description = i18n.t('life-scores.page-description');

  return {
    title,
    description,
    metadataBase: APP_URL ? new URL(APP_URL) : null,
    openGraph: {
      title,
      description,
      images: lifescoresImage.src
    },
    twitter: {
      title,
      description,
      images: lifescoresImage.src
    }
  };
}

export default async function LifescoresPage(
  props: PageProps & {
    params?: { lang?: string };
  }
) {
  const lang = props.params?.lang || 'en';
  await getI18nServer(lang);
  const { i18n } = useLingui();
  const user = await getCurrentUserServer();
  const graphqlClient = await getServerGraphqlClient();
  const queryClient = getServerQueryClient();

  // The type of recommender to show at the bottom of the page.
  const recommenderType = 'TOP_PICKS';
  const entityTypes = ['GROWTH_REC'];
  const numRecommendations = 12;

  // Only prefetch lifescores if we know the user
  if (user) {
    queryClient.prefetchQuery(
      getLifescoreHistory(
        graphqlClient,
        user.id,
        'daily',
        lifescoreDayRanges['daily']
      )
    );

    queryClient.prefetchQuery(
      getLifescoreHistory(
        graphqlClient,
        user.id,
        'monthly',
        lifescoreDayRanges['monthly']
      )
    );

    queryClient.prefetchQuery(
      getRecommendations(
        graphqlClient,
        recommenderType,
        entityTypes,
        numRecommendations
      )
    );
  }

  return (
    <PageLayout
      PageTitleProps={{
        title: <Trans id="life-scores.title">Life Scores</Trans>
      }}
      SocialShareButtonProps={{
        isTextButton: true,
        title: i18n.t('life-scores.page-title'),
        description: i18n.t('life-scores.page-description')
      }}
    >
      <HydrationBoundary state={dehydrate(getServerQueryClient())}>
        <LifescoreHistorySummary lifescoreType="daily" />
        <LifescoreHistorySummary lifescoreType="monthly" />

        <Suspense
          fallback={
            <Stack position="relative" spacing={2} direction="column">
              <Typography variant="h5">
                <Trans id="lifescore.recommedations">Recommended For You</Trans>
              </Typography>
              <CarouselSkeleton />
            </Stack>
          }
        >
          <RecommendationsEntityCarousel
            data-testid="lifescore-recs"
            recommenderType={recommenderType}
            entityTypes={entityTypes}
            numItems={numRecommendations}
            title={
              <Trans id="lifescore.recommedations">Recommended For You</Trans>
            }
          />
        </Suspense>
      </HydrationBoundary>
    </PageLayout>
  );
}
