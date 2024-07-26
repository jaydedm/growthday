'use client';
import { UserProfileLoadingSkeleton } from '@/app/[lang]/(shell)/profile/components/user-profile-loading-skeleton';
import { PageLayout } from '@/components/layouts/page-layout';

export default function Loading() {
  return (
    <PageLayout>
      <UserProfileLoadingSkeleton />
    </PageLayout>
  );
}
