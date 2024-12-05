import { CampaignUpsellSkeleton } from './components/campaign-upsell-skeleton';
import { Suspense } from 'react';
import { CampaignUpsellPageContent } from './components/campaign-upsell-page-content';
import { PageProps } from '@/types';

export default async function CampaignUpsellPage({
  params: { slug }
}: PageProps<{ slug: string }>) {
  return (
    <Suspense fallback={<CampaignUpsellSkeleton />}>
      <CampaignUpsellPageContent slug={slug} />
    </Suspense>
  );
}
