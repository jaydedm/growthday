import { UserProfileLoadingSkeleton } from './skeleton';
import { PageLayout } from '@/components/layouts/page-layout';

export default function Loading() {
  return (
    <PageLayout>
      <UserProfileLoadingSkeleton />
    </PageLayout>
  );
}
