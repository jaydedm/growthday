import { Theme, useMediaQuery } from '@mui/material';

export type ResponsiveValuesMap<T = any> = {
  mobile: T;
  tablet: T;
  desktop: T;
};

export function useResponsiveValues<T = any>(
  valuesMap: ResponsiveValuesMap<T>
) {
  const isMobileView = useMediaQuery((theme: Theme) =>
    theme.breakpoints.down('md')
  );
  const isTabletView = useMediaQuery((theme: Theme) =>
    theme.breakpoints.between('md', 'lg')
  );

  return isMobileView
    ? valuesMap.mobile
    : isTabletView
      ? valuesMap.tablet
      : valuesMap.desktop;
}
