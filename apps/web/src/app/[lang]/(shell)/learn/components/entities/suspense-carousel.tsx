'use client';

import { ReactElement, Suspense } from 'react';
import { SkeletonEntityCarousel } from './shadow-entity-carousel';

interface CarouselShelfProps {
  component: React.ComponentType<any>;
  title: ReactElement;
  fallbackRows?: number;
  [key: string]: any;
}

export const SuspenseCarousel = ({
  component: CarouselComponent,
  title,
  fallbackRows = 1,
  ...props
}: CarouselShelfProps) => {
  return (
    <Suspense
      fallback={<SkeletonEntityCarousel title={title} rows={fallbackRows} />}
    >
      <CarouselComponent title={title} {...props} />
    </Suspense>
  );
};
