'use client';

import { useStreamCurrentUserProfile } from '@/app/[lang]/(shell)/profile/api/user-profile/read/client';
import dayjs from 'dayjs';

export function UserSinceMonth() {
  const { data: userProfile } = useStreamCurrentUserProfile();
  return dayjs(userProfile?.createdAt).format('MMM YYYY');
}
