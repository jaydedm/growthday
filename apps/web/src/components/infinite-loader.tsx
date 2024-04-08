import { ReactNode, useEffect, useRef } from 'react';
import { useDebouncedCallback } from 'use-debounce';

export type InfiniteLoaderProps = {
  isLoading?: boolean;
  hasMore?: boolean;
  loadMore?: () => void;
  children?: ReactNode;
};

export function InfiniteLoader({
  isLoading,
  loadMore,
  hasMore,
  children,
}: InfiniteLoaderProps) {
  const loaderRef = useRef<HTMLDivElement>(null);

  const handleObserver = useDebouncedCallback(
    (entries: IntersectionObserverEntry[]) => {
      const target = entries[0];
      if (!isLoading && hasMore && target.isIntersecting) {
        loadMore?.();
      }
    },
    1000,
    {
      debounceOnServer: false,
    }
  );

  useEffect(() => {
    const option = {
      root: null,
      rootMargin: '20px',
      threshold: 0,
    };
    const observer = new IntersectionObserver(handleObserver, option);
    if (loaderRef.current) {
      observer.observe(loaderRef.current);
    }
    return () => observer.disconnect();
  }, [handleObserver, hasMore]);

  if (!hasMore) {
    return null;
  }

  return <div ref={loaderRef}>{children}</div>;
}
