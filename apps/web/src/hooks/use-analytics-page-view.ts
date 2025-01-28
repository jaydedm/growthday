'use client';

import { useCleanPathname } from '@/hooks/use-clean-pathname';
import { useEffect } from 'react';
import capitalize from 'lodash-es/capitalize';

export function useAnalyticsPageView() {
  const pathname = useCleanPathname();
  useEffect(() => {
    const category = pathname === '/' ? 'Home' : capitalize(pathname);
    analytics.page(category);
  }, [pathname]);
}
