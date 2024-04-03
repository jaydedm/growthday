'use client';

import {
  createArrowButton,
  createResponsiveSetting,
  slidesToShow,
} from '@/components/carousel/utils';
import { themeMap } from '@/utils/theme';
import Slider, { Settings } from '@ant-design/react-slick';
import { useTheme } from '@mui/material';
import { Breakpoint } from '@mui/system/createTheme/createBreakpoints';
import { useMemo } from 'react';

import 'slick-carousel/slick/slick.css';
import './carousel.scss';

const theme = themeMap.light;

const settings: Settings = {
  dots: false,
  infinite: false,
  slidesToShow,
  slidesToScroll: slidesToShow,
  swipe: true,
  draggable: true,
  nextArrow: createArrowButton('next'),
  prevArrow: createArrowButton('prev'),
};

export type CarouselProps = Settings & Partial<Record<Breakpoint, Settings>>;

export function Carousel({ xs, sm, md, lg, xl, ...props }: CarouselProps) {
  const { direction } = useTheme();
  const responsive = useMemo(() => {
    const responsiveMap: Record<Breakpoint, Settings | undefined> = {
      xs,
      sm,
      md,
      lg,
      xl,
    };
    return theme.breakpoints.keys.map((key) =>
      createResponsiveSetting(key, responsiveMap[key])
    );
  }, [xs, sm, md, lg, xl]);

  return (
    <Slider
      {...settings}
      responsive={responsive}
      {...props}
      rtl={direction === 'rtl'}
    />
  );
}
