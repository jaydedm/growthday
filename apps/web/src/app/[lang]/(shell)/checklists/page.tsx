import type { Metadata } from 'next';
import { getI18nServer } from '@/i18n/server';
import { Checklists } from './components/checklists';
import { PageLayout } from '@/components/layouts/page-layout';

const { APP_URL } = process.env;

interface GenerateMetadataProps {
  params: {
    lang: string;
  };
}

export async function generateMetadata({
  params,
}: GenerateMetadataProps): Promise<Metadata> {
  const i18n = await getI18nServer(params.lang);
  const title = i18n.t('checklists.meta.title');
  const description = i18n.t('checklists.meta.description');
  return {
    title,
    description,
    metadataBase: APP_URL ? new URL(APP_URL) : null,
    openGraph: {
      title,
      description,
      images: [],
    },
    twitter: {
      title,
      description,
      images: [],
    },
  };
}

export default async function ChecklistsPage() {
  return (
    <PageLayout maxWidth="md">
      <Checklists />
    </PageLayout>
  );
}
