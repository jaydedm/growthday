'use client';

import { useStreamCurrentUserProfile } from '@/app/[lang]/(shell)/profile/api/user-profile/read/client';

export function TotalCoinsCount() {
  const { data: userProfile } = useStreamCurrentUserProfile();
  return userProfile?.totalCoinsCount ?? 0;
}
