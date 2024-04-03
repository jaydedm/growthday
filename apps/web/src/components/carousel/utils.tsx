import { ArrowButton } from '@/components/carousel/arrow-button';
import { themeMap } from '@/utils/theme';
import { ResponsiveObject, Settings } from '@ant-design/react-slick';
import { Breakpoint } from '@mui/system/createTheme/createBreakpoints';

const theme = themeMap.light;

export const slidesToShow = 5;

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
