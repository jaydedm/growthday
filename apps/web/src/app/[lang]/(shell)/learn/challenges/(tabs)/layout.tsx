import {
  listChallengeProgress,
  listChallenges
} from '@/api/challenges/list-server';
import { PageLayout } from '@/components/layouts/page-layout';
import { LayoutProps } from '@/types';
import { getServerQueryClient } from '@/utils/react-query-server';
import { Trans } from '@lingui/macro';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';

export default async function ChallengesTabLayout({ children }: LayoutProps) {
  await listChallenges();
  await listChallengeProgress();
  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <PageLayout
        PageTitleProps={{
          title: (
            <Trans id="challenge.title">
              Supercharge your growth with our challenges!
            </Trans>
          ),
          subtitle: (
            <Trans id="challenge.subtitle">
              Challenges are a great way to build healthy habits. Take part with
              the community and earn rewards when you stay on track!
            </Trans>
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
        {children}
      </PageLayout>
    </HydrationBoundary>
  );
}
