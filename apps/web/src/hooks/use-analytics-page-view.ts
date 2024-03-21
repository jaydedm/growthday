import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { capitalCase } from 'change-case';

export function useAnalyticsPageView() {
  const pathname = usePathname();
  useEffect(() => {
    const category = pathname === '/' ? 'Home' : capitalCase(pathname);
    analytics.page(category);
  }, [pathname]);
}
