'use client';

import { CarouselSkeleton } from '@/components/carousel/carousel-skeleton';
import { Stack, Typography } from '@mui/material';
import { ReactElement, Suspense, ComponentType } from 'react';

interface CarouselShelfProps {
  component: ComponentType<any>;
  title: ReactElement;
  [key: string]: any;
}

export const SuspenseCarousel = ({
  component: CarouselComponent,
  title,
  ...props
}: CarouselShelfProps) => {
  return (
    <Suspense
      fallback={
        <Stack position="relative" spacing={2} direction="column">
          <Typography variant="h5" fontSize="20px" fontWeight="600">{title}</Typography>
          <CarouselSkeleton {...props.carouselProps} />
        </Stack>
      }
    >
      <CarouselComponent title={title} {...props} />
    </Suspense>
  );
};
