'use client';
import { authStore } from '@/stores/auth-store';
import { useRef } from 'react';
import dayjs from 'dayjs';

/**
 * Component to update dayjs globally whenever user's timezone is changed
 */
export function DayjsUpdater() {
  const user = authStore.useTracked.user();
  const zoneInfo = useRef<null | string>(null);

  if (user?.zoneinfo && zoneInfo.current !== user?.zoneinfo) {
    zoneInfo.current = user.zoneinfo;
    dayjs.tz.setDefault(zoneInfo.current);
  }

  return null;
}
