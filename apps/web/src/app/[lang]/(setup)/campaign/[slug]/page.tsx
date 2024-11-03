import { getCurrentUserServer } from '@/actions/get-current-user-server';
import { Suspense } from 'react';
import { CampaignSkeleton } from './components/campaign-skeleton';
import { getCampaign } from './api/get-server';
import { CampaignPageContent } from './components/campaign-page-content';
import { getI18nServer } from '@/i18n/server';
import { PageProps } from '@/types';

export default async function CampaignPage({
  params: { lang, slug }
}: PageProps<{ slug: string }>) {
  const user = await getCurrentUserServer();
  await getI18nServer(lang);
  await getCampaign(slug);
  return (
    <Suspense fallback={<CampaignSkeleton isSignedIn={!!user} />}>
      <CampaignPageContent slug={slug} />
    </Suspense>
  );
}
