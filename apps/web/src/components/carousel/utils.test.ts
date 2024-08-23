import { Breakpoint } from '@mui/material/styles';
import { Navigation } from 'swiper/modules';
import { SwiperOptions } from 'swiper/types';
import {
  createCarouselBreakpoints,
  createCarouselStyles,
  defaultSwiperProps
} from './utils';
import { theme } from '@/utils/theme';
import { SwiperProps } from 'swiper/react';

describe('createCarouselBreakpoints', () => {
  it('should create breakpoints configuration with correct slidesPerView values', () => {
    const breakpointMap: Partial<
      Record<Breakpoint, SwiperOptions | undefined>
    > = {
      xs: { slidesPerView: 1 },
      md: { slidesPerView: 2 }
    };

    const breakpoints = createCarouselBreakpoints(breakpointMap);

    expect(breakpoints).toEqual({
      [theme.breakpoints.values.xs]: { slidesPerView: 1 },
      [theme.breakpoints.values.sm]: { slidesPerView: 1 },
      [theme.breakpoints.values.md]: { slidesPerView: 2 },
      [theme.breakpoints.values.lg]: { slidesPerView: 3 },
      [theme.breakpoints.values.xl]: { slidesPerView: 4 }
    });
  });
});

describe('createCarouselStyles', () => {
  it('should generate correct CSS properties for given SwiperProps', () => {
    const swiperProps: SwiperProps = {
      spaceBetween: 16,
      breakpoints: {
        md: { slidesPerView: 2 }
      }
    };

    const styles = createCarouselStyles(swiperProps);

    expect(styles).toEqual({
      '--space-between': '16px',
      '--slides-xs': 1,
      '--slides-sm': 1,
      '--slides-md': 2,
      '--slides-lg': 3,
      '--slides-xl': 4
    });
  });

  it('should handle missing spaceBetween and breakpoints', () => {
    const swiperProps: SwiperProps = {};

    const styles = createCarouselStyles(swiperProps);

    expect(styles).toEqual({
      '--space-between': '0px',
      '--slides-xs': 1,
      '--slides-sm': 1,
      '--slides-md': 2,
      '--slides-lg': 3,
      '--slides-xl': 4
    });
  });
});

describe('defaultSwiperProps', () => {
  it('should have default SwiperProps configured correctly', () => {
    expect(defaultSwiperProps.modules).toContain(Navigation);
    expect(defaultSwiperProps.freeMode).toBe(true);
    expect(defaultSwiperProps.spaceBetween).toBe(16);
    expect(defaultSwiperProps.grabCursor).toBe(true);
  });
});
