import { AspectRatio } from '@/components/aspect-ratio';
import {
  breakpointSlidesPerView,
  defaultSwiperProps
} from '@/components/carousel/utils';
import Card from '@mui/material/Card';
import Skeleton from '@mui/material/Skeleton';
import { Breakpoint } from '@mui/material/styles';
import Grid from '@mui/material/Unstable_Grid2';
import range from 'lodash-es/range';
import { SwiperOptions } from 'swiper/types';

export type GridSkeletonProps = {
  xs?: SwiperOptions;
  sm?: SwiperOptions;
  md?: SwiperOptions;
  lg?: SwiperOptions;
  xl?: SwiperOptions;
  slidesPerViewPerBreakpoint?: number;
  spaceBetween?: number;
  skeletonAspectRatio?: [number, number];
  numberOfCards?: number;
};

function getGridSpacing(spaceBetween: GridSkeletonProps['spaceBetween']) {
  const spacing = spaceBetween || defaultSwiperProps.spaceBetween;
  return typeof spacing === 'number' ? spacing / 8 : spacing;
}

function getGridSize(
  breakpoint: Breakpoint,
  slidesPerViewPerBreakpoint?: number,
  swiperOptions?: SwiperOptions
) {
  const slidesPerView =
    slidesPerViewPerBreakpoint ||
    (typeof swiperOptions?.slidesPerView === 'number'
      ? swiperOptions?.slidesPerView
      : breakpointSlidesPerView[breakpoint]);

  return 12 / slidesPerView;
}

export function GridSkeleton({
  xs,
  sm,
  md,
  lg,
  xl,
  slidesPerViewPerBreakpoint,
  spaceBetween,
  skeletonAspectRatio,
  numberOfCards = 24
}: GridSkeletonProps) {
  return (
    <Grid container spacing={getGridSpacing(spaceBetween)}>
      {range(numberOfCards).map((index) => (
        <Grid
          key={index}
          xs={getGridSize('xs', slidesPerViewPerBreakpoint, xs)}
          sm={getGridSize('sm', slidesPerViewPerBreakpoint, sm)}
          md={getGridSize('md', slidesPerViewPerBreakpoint, md)}
          lg={getGridSize('lg', slidesPerViewPerBreakpoint, lg)}
          xl={getGridSize('xl', slidesPerViewPerBreakpoint, xl)}
        >
          <Card>
            <AspectRatio ratio={skeletonAspectRatio}>
              <Skeleton variant="rounded" height="100%" />
            </AspectRatio>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
}
