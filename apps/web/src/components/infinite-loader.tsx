'use client';

import { BoxProps } from '@mui/material';
import Box from '@mui/material/Box';
import { useEffect, useRef } from 'react';
import { useDebounceCallback } from 'usehooks-ts';

export type InfiniteLoaderProps = BoxProps & {
  isLoading?: boolean;
  hasMore?: boolean;
  loadMore?: () => void;
};

export function InfiniteLoader({
  isLoading,
  loadMore,
  hasMore,
  children,
  ...boxProps
}: InfiniteLoaderProps) {
  const loaderRef = useRef<HTMLDivElement>(null);

  const handleObserver = useDebounceCallback(
    (entries: IntersectionObserverEntry[]) => {
      const target = entries[0];
      if (!isLoading && hasMore && target.isIntersecting) {
        loadMore?.();
      }
    },
    200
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

  return (
    <Box position="relative" ref={loaderRef} {...boxProps}>
      {children}
    </Box>
  );
}
