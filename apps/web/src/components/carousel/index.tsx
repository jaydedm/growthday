'use client';

import {
  Children,
  MutableRefObject,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import ChevronLeftOutlined from '@mui/icons-material/ChevronLeftOutlined';
import ChevronRightOutlined from '@mui/icons-material/ChevronRightOutlined';
import Box, { BoxProps } from '@mui/material/Box';
import Stack, { StackProps } from '@mui/material/Stack';
import IconButton, { IconButtonProps } from '@mui/material/IconButton';
import { useTheme, Breakpoint } from '@mui/material/styles';
import { useLingui } from '@lingui/react';
import { CarouselSkeleton } from './carousel-skeleton';

import {
  Swiper,
  SwiperProps,
  SwiperSlide,
  SwiperRef,
  SwiperClass
} from 'swiper/react';
import { SwiperOptions } from 'swiper/types';
import {
  createCarouselBreakpoints,
  createCarouselStyles,
  defaultSwiperProps
} from './utils';

import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import './caoursel.scss';

export type CarouselProps = SwiperProps &
  Partial<Record<Breakpoint, SwiperOptions>> & {
    ContainerProps?: BoxProps;
    ButtonContainerProps?: StackProps;
    ButtonProps?: IconButtonProps;
    slidesPerViewPerBreakpoint?: number;
    swiperRef?: MutableRefObject<SwiperRef>;
    isLoading?: boolean;
    hideNavigation?: boolean;
    navigationSpeed?: number;
    skeletonAspectRatio?: [number, number];
  };

type NavigationState = {
  prev: 'active' | 'disabled';
  next: 'active' | 'disabled';
};

/**
 * A responsive carousel component built with the Swiper library, which supports
 * custom breakpoints, navigation buttons, and additional customization options.
 *
 * @remarks
 * - The `Carousel` component utilizes the `Swiper` library for slide functionality and the `MUI` library
 *   for styling and additional features.
 * - The component dynamically adjusts the carousel's behavior and layout based on screen size using breakpoints.
 * - Navigation buttons are automatically enabled or disabled based on the current slide position.
 * - The component also supports custom styles and configurations for the carousel container and buttons.
 */
export function Carousel({
  xs,
  sm,
  md,
  lg,
  xl,
  children,
  ContainerProps,
  ButtonContainerProps,
  ButtonProps,
  slidesPerViewPerBreakpoint,
  swiperRef,
  isLoading,
  hideNavigation,
  navigationSpeed,
  skeletonAspectRatio,
  ...props
}: CarouselProps) {
  const { i18n } = useLingui();

  const [navigationState, setNavigationState] = useState<NavigationState>({
    prev: props.loop ? 'active' : 'disabled',
    next: props.loop ? 'active' : 'disabled'
  });
  const ref = useRef<SwiperRef>(null);

  const { direction } = useTheme();
  const breakpoints = useMemo(
    () =>
      createCarouselBreakpoints(
        { xs, sm, md, lg, xl },
        slidesPerViewPerBreakpoint
      ),
    [xs, sm, md, lg, xl, slidesPerViewPerBreakpoint]
  );

  const prev = () => {
    if (navigationState.prev === 'active') {
      ref.current?.swiper.slidePrev(navigationSpeed);
    }
  };

  const next = () => {
    if (navigationState.next === 'active') {
      ref.current?.swiper.slideNext(navigationSpeed);
    }
  };

  const updateState = useCallback(() => {
    setTimeout(() => {
      const swiper = ref.current?.swiper;
      if (swiper) {
        setNavigationState({
          prev:
            !swiper.allowSlidePrev ||
            (swiper.isBeginning && !swiper.loopedSlides)
              ? 'disabled'
              : 'active',
          next:
            !swiper.allowSlideNext || (swiper.isEnd && !swiper.loopedSlides)
              ? 'disabled'
              : 'active'
        });
      }
    });
  }, []);

  const onSlideChange = (swiper: SwiperClass) => {
    updateState();
    props.onSlideChange?.(swiper);
  };

  const onBreakpoint = (
    swiper: SwiperClass,
    breakpointParams: SwiperOptions
  ) => {
    updateState();
    props.onBreakpoint?.(swiper, breakpointParams);
  };

  const onInit = (swiper: SwiperClass) => {
    updateState();
    props.onInit?.(swiper);
    if (swiperRef && ref.current) {
      swiperRef.current = ref.current;
    }
  };

  const onDestroy = (swiper: SwiperClass) => {
    // Swiper does not clean up any pagination elements that it creates, so
    // we manually destroy any elements in case the anchor is outside the carousel
    if (swiper.pagination?.el) {
      swiper.pagination.el.innerHTML = '';
    }
  };

  useEffect(() => {
    updateState();
  }, [
    updateState,
    props.allowSlideNext,
    props.allowSlidePrev,
    isLoading,
    children
  ]);

  const swiperProps: SwiperProps = {
    dir: direction,
    breakpoints,
    ...defaultSwiperProps,
    ...props
  };

  if (isLoading) {
    return (
      <CarouselSkeleton
        {...{
          xs,
          sm,
          md,
          lg,
          xl,
          spaceBetween: props.spaceBetween,
          slidesPerViewPerBreakpoint,
          skeletonAspectRatio
        }}
      />
    );
  }

  return (
    <Box
      zIndex={0}
      position="relative"
      {...ContainerProps}
      style={createCarouselStyles(swiperProps)}
    >
      {!hideNavigation && (
        <Stack
          direction="row"
          spacing={1}
          {...ButtonContainerProps}
          sx={[
            {
              position: 'absolute',
              zIndex: 2,
              top: -48,
              right: 0
            },
            ...(Array.isArray(ButtonContainerProps?.sx)
              ? ButtonContainerProps.sx
              : [ButtonContainerProps?.sx])
          ]}
        >
          <IconButton
            size="small"
            color="primary"
            onClick={prev}
            disabled={navigationState.prev === 'disabled'}
            aria-label={i18n.t('common.previous')}
            {...ButtonProps}
            sx={[
              {
                color: 'primary.dark'
              },
              ...(Array.isArray(ButtonProps?.sx)
                ? ButtonProps.sx
                : [ButtonProps?.sx])
            ]}
          >
            <ChevronLeftOutlined />
          </IconButton>
          <IconButton
            size="small"
            color="primary"
            onClick={next}
            disabled={navigationState.next === 'disabled'}
            aria-label={i18n.t('common.next')}
            {...ButtonProps}
            sx={[
              {
                color: 'primary.dark'
              },
              ...(Array.isArray(ButtonProps?.sx)
                ? ButtonProps.sx
                : [ButtonProps?.sx])
            ]}
          >
            <ChevronRightOutlined />
          </IconButton>
        </Stack>
      )}
      <Swiper
        {...swiperProps}
        onInit={onInit}
        ref={ref}
        onSlideChange={onSlideChange}
        onDestroy={onDestroy}
        onBreakpoint={onBreakpoint}
      >
        {Children.toArray(children).map((child, index) => (
          <SwiperSlide key={index}>{child}</SwiperSlide>
        ))}
      </Swiper>
    </Box>
  );
}
