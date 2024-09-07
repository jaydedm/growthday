import lifescoresImage from '@/assets/images/lifescores.webp';
import { PageLayout } from '@/components/layouts/page-layout';
import { getI18nServer } from '@/i18n/server';
import { getServerQueryClient } from '@/libs/react-query/server';
import { PageProps } from '@/types';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { Metadata } from 'next';
import { prefetchLifescoreHistory } from './api/prefetch-lifescore-history';
import { lifescoreDayRanges } from './assessments/constants/labels';
import { LifescoreHistorySummary } from './components/lifescore-history-summary';

const { APP_URL } = process.env;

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

  // Fetch the lifescores for daily and monthly
  await Promise.all([
    prefetchLifescoreHistory('daily', lifescoreDayRanges['daily']),
    prefetchLifescoreHistory('monthly', lifescoreDayRanges['monthly'])
  ]);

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
      </HydrationBoundary>
    </PageLayout>
  );
}
