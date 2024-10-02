
import { getI18nServer } from '@/i18n/server';
import { PageLayout } from '@/components/layouts/page-layout';
import { LayoutProps } from '@/types';
import { CommunityTabs } from './components/community-tabs';

export default async function CommunityLayout({
  params,
  children
}: LayoutProps) {

  await getI18nServer(params.lang);

  return (
    <>
      <CommunityTabs />
      <PageLayout>
        {children}
      </PageLayout>
    </>
  );
}
