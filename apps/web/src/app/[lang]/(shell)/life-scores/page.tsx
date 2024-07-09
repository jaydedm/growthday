import { Metadata } from 'next';
import { LifeScoresPageContent } from './page-content';
import lifescoresImage from '@/assets/images/lifescores.webp';
import { LayoutProps } from '@/types';
import { getI18nServer } from '@/i18n/server';

const { APP_URL } = process.env;

export async function generateMetadata({
  params,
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
      images: lifescoresImage.src,
    },
    twitter: {
      title,
      description,
      images: lifescoresImage.src,
    },
  };
}

export default function LifescoresPage() {
  return <LifeScoresPageContent />;
}
