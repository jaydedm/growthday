import type { Metadata } from 'next';
import { getI18nServer } from '@/i18n/server';
import { PageLayout } from '@/components/layouts/page-layout';
import { ChecklistPageHeader } from './components/checklist-page-header';
import { ChecklistCalendar } from './components/checklist-calendar';
import { ChecklistDate } from './components/checklist-date';
import { ChecklistListWrapper } from './components/checklist-list-wrapper';
import { ChecklistDevTools } from './components/dev-tools';

const { APP_URL } = process.env;

interface GenerateMetadataProps {
  params: {
    lang: string;
  };
}

export async function generateMetadata({
  params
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
      images: []
    },
    twitter: {
      title,
      description,
      images: []
    }
  };
}

export default async function ChecklistsPage() {
  return (
    <PageLayout>
      <ChecklistPageHeader />
      <ChecklistDate />
      <ChecklistCalendar />
      <ChecklistListWrapper />
      {process.env.NODE_ENV !== 'production' && <ChecklistDevTools />}
    </PageLayout>
  );
}
