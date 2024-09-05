'use client';

import { PageLayout } from '@/components/layouts/page-layout';
import { LifescoreHistorySummary } from './components/lifescore-history-summary';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';

export function LifeScoresPageContent() {
  const { i18n } = useLingui();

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
      <LifescoreHistorySummary lifescoreType="daily" />
      <LifescoreHistorySummary lifescoreType="monthly" />
    </PageLayout>
  );
}
