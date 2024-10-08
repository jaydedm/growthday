import { PageLayout } from '@/components/layouts/page-layout';

export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <PageLayout>
      {children}
    </PageLayout>
  );
}
