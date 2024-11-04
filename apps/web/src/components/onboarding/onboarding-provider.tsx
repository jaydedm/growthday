'use client';

import { useGetCurrentUserProfile } from '@/app/[lang]/(shell)/profile/api/user-profile/read/client';
import { appStore } from '@/stores/app-store';
import { isOnboardingComplete } from './utils';
import jsCookie from 'js-cookie';
import dynamic from 'next/dynamic';
import { useEffect } from 'react';

const OnboardingModal = dynamic(
  () => import('./onboarding-modal').then((mod) => mod.OnboardingModal),
  { ssr: false }
);

export function OnboardingProvider() {
  const { data: userProfile, isLoading } = useGetCurrentUserProfile();

  const open = appStore.useTracked.onboardingOpen();

  useEffect(() => {
    if (!isLoading && userProfile) {
      const skipOnboarding = jsCookie.get('skip-onboarding');
      if (skipOnboarding) return;

      const onboardingComplete = isOnboardingComplete(userProfile);

      if (!onboardingComplete) {
        appStore.set.onboardingOpen(true);
      }
    }
  }, [userProfile, isLoading]);

  return open && <OnboardingModal open={open} />;
}
