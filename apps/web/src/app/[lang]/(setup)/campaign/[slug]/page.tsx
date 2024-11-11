import { getServerQueryClient } from '@/libs/react-query/server';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { Suspense } from 'react';
import { CampaignSkeleton } from './components/campaign-skeleton';
import { getCampaign } from './api/get-server';
import { CampaignPageContent } from './components/campaign-page-content';
import { PageProps } from '@/types';

export default async function CampaignPage({
  params: { slug }
}: PageProps<{ slug: string }>) {
  await getCampaign(slug);
  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <Suspense fallback={<CampaignSkeleton />}>
        <CampaignPageContent slug={slug} />
      </Suspense>
    </HydrationBoundary>
  );
}
