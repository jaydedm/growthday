import { CampaignUpsellPageContent } from './components/campaign-upsell-page-content';
import { PageProps } from '@/types';

export default async function CampaignUpsellPage({
  params: { slug }
}: PageProps<{ slug: string }>) {
  return <CampaignUpsellPageContent slug={slug} />;
}
