'use client';
import { useCallback } from 'react';
import { createPathWithLocale } from '../utils/create-path-with-locale';
import { usePathname, useRouter } from 'next/navigation';

export function useChangeLocale() {
  const router = useRouter();
  const pathname = usePathname();

  return useCallback(
    (locale: string) => {
      const search =
        typeof window !== 'undefined' ? window.location.search : '';
      router.replace(
        createPathWithLocale({
          pathname,
          search,
          locale,
        })
      );
      router.refresh();
    },
    [pathname, router]
  );
}
