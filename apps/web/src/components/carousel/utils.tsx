import { ArrowButton } from '@/components/carousel/arrow-button';
import { theme } from '@/utils/theme';
import { ResponsiveObject, Settings } from '@ant-design/react-slick';
import { Breakpoint } from '@mui/system/createTheme/createBreakpoints';

export const slidesToShow = 4;

const responsiveSlidesToShow: Record<Breakpoint, number> = {
  xl: 4,
  lg: 3,
  md: 2,
  sm: 1,
  xs: 1,
};

export function createResponsiveSetting(
  breakpoint: Breakpoint,
  settings: Settings = {}
): ResponsiveObject {
  const slidesToShow =
    settings.slidesToShow || responsiveSlidesToShow[breakpoint];

  return {
    breakpoint: theme.breakpoints.values[breakpoint],
    settings: {
      slidesToShow,
      slidesToScroll: slidesToShow,
      ...settings,
    },
  };
}

export function createArrowButton(navigation: 'next' | 'prev') {
  return <ArrowButton navigation={navigation} />;
}
