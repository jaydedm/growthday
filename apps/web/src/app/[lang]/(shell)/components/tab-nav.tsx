'use client';
import { ReactNode, SyntheticEvent } from 'react';
import { alpha, styled } from '@mui/material/styles';
import TabList from '@mui/lab/TabList';
import Box from '@mui/material/Box';

export type TabNavProps = {
  children: ReactNode;
  onChange: (_: SyntheticEvent, newValue: any) => void;
  withBackground?: boolean;
  isHorizontal?: boolean;
};

const StyledTabList = styled(TabList)(
  ({ orientation, theme: { palette, typography } }) => ({
    minHeight: 0,

    '& .MuiTab-root': {
      ...typography.body1,
      fontFamily: 'inherit',
      minHeight: 0,
      ...(orientation === 'vertical'
        ? {
            alignItems: 'self-start',
            justifyContent: 'flex-start',
            padding: '8px 16px'
          }
        : {})
    },
    '& .MuiTabs-indicator': {
      left: 0,
      background: palette.primary.dark
    },
    '& .Mui-selected': {
      background: alpha(palette.primary.main, 0.1),
      color: palette.primary.main,
      fontWeight: 500
    }
  })
);

export function TabNav({
  children,
  onChange,
  withBackground,
  isHorizontal
}: TabNavProps) {
  const orientation = isHorizontal ? 'horizontal' : 'vertical';
  const variant = isHorizontal ? 'scrollable' : 'standard';
  const scrollButtons = isHorizontal ? 'auto' : false;

  const Component = () => (
    <StyledTabList
      variant={variant}
      textColor="inherit"
      scrollButtons={scrollButtons}
      onChange={onChange}
      orientation={orientation}
    >
      {children}
    </StyledTabList>
  );

  if (!withBackground) return <Component />;

  return (
    <Box
      sx={{
        background: (theme) => theme.palette.background.paper,
        borderRadius: '8px',
        pt: 1,
        pb: orientation === 'horizontal' ? 0 : 1,
        px: orientation === 'vertical' ? 0 : 1
      }}
    >
      <Component />
    </Box>
  );
}
