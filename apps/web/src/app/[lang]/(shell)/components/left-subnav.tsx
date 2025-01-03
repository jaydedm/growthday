'use client'
import { ReactNode, SyntheticEvent } from 'react';
import { styled, SxProps } from '@mui/material/styles';
import TabList, { TabListProps } from '@mui/lab/TabList';
import Box from '@mui/material/Box';

export type LeftSubNavProps = {
  children: ReactNode; 
  onChange: (_: SyntheticEvent, newValue: any) => void;
  centered?: TabListProps['centered'];
  variant?: TabListProps['variant'];
  scrollButtons?: TabListProps['scrollButtons'];
  sx?: SxProps;
  withBackground?: boolean;
  orientation?: TabListProps['orientation'];
  TabListProps?: TabListProps;
}

const StyledTabList = styled(TabList, {
  shouldForwardProp: () => true,
})<TabListProps>((props) => ({
  ...(props?.orientation === 'vertical' && {
    '& .MuiTab-root': {
      alignItems: 'self-start',
      justifyContent: 'flex-start',
    },
  }),
  '& button, a': {
    minHeight: 0,
    padding: '6px 16px',
  },
  '& .MuiTabs-indicator': {
    left: 0,
    //bottom: props?.orientation === 'vertical' ? 0 : 8,
    background: '#0364E2'
  },
  '& .MuiTab': {
    border: '1px solid purple'
  },
  '& .Mui-selected': {
    background: 'rgba(47, 147, 249, 0.1)',
    color: 'rgba(3, 100, 226, 1)',
    fontWeight: '500',
    justifyContent: 'flex-start',
    '& span': {
      fontWeight: '500'
    }
  },
  '& span': {
    fontSize: '16px',
    lineHeight: '24px'
  }
}));

export function LeftSubNav({
  children,
  onChange,
  sx,
  centered,
  variant,
  scrollButtons,
  withBackground = false,
  orientation = 'vertical',
  TabListProps = {}
}: LeftSubNavProps) {

  const Component = () => (
    <StyledTabList
      textColor="inherit"
      variant={variant || 'standard'}
      scrollButtons={scrollButtons}
      onChange={onChange}
      orientation={orientation}
      centered={centered}
      sx={sx}
      {...TabListProps}
    >
      {children}
    </StyledTabList>
  );

  if (!withBackground) return <Component />;

  return (
    <Box
      sx={{
        background: theme => theme.palette.background.paper,
        borderRadius: '8px',
        pt: 1,
        pb: orientation === 'horizontal' ? 0 : 1,
        px: orientation === 'vertical' ? 0 : 1
      }}
    >
      <Component />
    </Box>
  )
}
