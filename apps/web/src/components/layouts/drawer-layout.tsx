'use client';

import { PageLayout, PageLayoutProps } from '@/components/layouts/page-layout';
import { useLingui } from '@lingui/react';
import { Backdrop, DrawerProps, Theme, useMediaQuery } from '@mui/material';
import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import Stack from '@mui/material/Stack';
import { styled } from '@mui/material/styles';
import IconButton from '@mui/material/IconButton';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import { Breakpoint } from '@mui/system/createTheme/createBreakpoints';
import { clsx } from 'clsx';
import { ReactNode, useEffect, useState } from 'react';

const drawerWidth = 400;
const headerHeight = 64;
const breakpoint: Breakpoint = 'lg';

const DrawerContainer = styled(Stack, {
  shouldForwardProp: (propName) => !['hydrated'].includes(propName as string)
})<{
  hydrated: boolean;
}>(({ theme, hydrated }) => ({
  [theme.breakpoints.down(breakpoint)]: {
    '@keyframes drawerResponsiveVisibility': {
      '0%': { display: 'none' },
      '99%': { display: 'none' },
      '100%': {}
    },
    '.drawer-backdrop, .drawer-toggle, .drawer-panel': hydrated
      ? {
          animation: 'drawerResponsiveVisibility 300ms'
        }
      : {
          display: 'none'
        }
  }
}));

const StyledContent = styled('div', {
  shouldForwardProp: (propName) =>
    !['open', 'anchor'].includes(propName as string)
})<{
  open: boolean;
  anchor: DrawerProps['anchor'];
}>(({ theme, open, anchor }) => ({
  minWidth: 0,
  flexGrow: 1,
  zIndex: 0,
  position: 'relative',
  transition: open
    ? theme.transitions.create('margin', {
        easing: theme.transitions.easing.easeOut,
        duration: theme.transitions.duration.enteringScreen
      })
    : theme.transitions.create('margin', {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.leavingScreen
      }),
  [theme.breakpoints.up(breakpoint)]: {
    [anchor === 'left' ? 'marginLeft' : 'marginRight']: open
      ? 0
      : `-${drawerWidth}px`
  }
}));

const StyledDrawer = styled(Drawer)(({ theme, anchor }) => ({
  position: 'sticky',
  top: headerHeight,
  height: `calc(100vh - ${headerHeight}px)`,
  overflowY: 'auto',
  overflowX: 'hidden',
  width: drawerWidth,
  flexShrink: 0,
  pointerEvents: 'none',
  zIndex: theme.zIndex.drawer,
  '& > .MuiDrawer-paper': {
    boxSizing: 'border-box',
    position: 'relative',
    width: '100%',
    pointerEvents: 'auto'
  },
  [theme.breakpoints.down(breakpoint)]: {
    position: 'fixed',
    [anchor === 'left' ? 'left' : 'right']: 0
  }
}));

const StyledIconButton = styled(IconButton, {
  shouldForwardProp: (propName) =>
    !['open', 'anchor'].includes(propName as string)
})<{
  open: boolean;
  anchor: DrawerProps['anchor'];
}>(({ theme, open, anchor }) => ({
  position: 'absolute',
  [anchor === 'left' ? 'left' : 'right']: 16,
  bottom: 16,
  zIndex: 1,
  boxShadow: theme.shadows[2],
  border: `1px solid ${theme.palette.divider}`,
  backgroundColor: theme.palette.background.paper,
  '&:hover': {
    backgroundColor: theme.palette.background.default
  },
  transition: open
    ? theme.transitions.create('margin', {
        easing: theme.transitions.easing.easeOut,
        duration: theme.transitions.duration.enteringScreen
      })
    : theme.transitions.create('margin', {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.leavingScreen
      }),
  [anchor === 'left' ? 'marginLeft' : 'marginRight']: open
    ? `${drawerWidth - 32}px`
    : 0,
  [theme.breakpoints.up(breakpoint)]: {
    [anchor === 'left' ? 'left' : 'right']: 0,
    [anchor === 'left' ? 'marginLeft' : 'marginRight']: open
      ? -16
      : `-${drawerWidth - 16}px`
  }
}));

const StyledChevronLeftIcon = styled(ChevronLeftIcon, {
  shouldForwardProp: (propName) =>
    !['open', 'anchor'].includes(propName as string)
})<{
  open: boolean;
  anchor: DrawerProps['anchor'];
}>(({ theme, open, anchor }) => ({
  transition: theme.transitions.create('transform', {
    easing: theme.transitions.easing.easeInOut,
    duration: theme.transitions.duration.short
  }),
  transform:
    (anchor === 'left' && open) || (anchor === 'right' && !open)
      ? `rotate(0deg)`
      : `rotate(180deg)`
}));

export type DrawerLayoutProps = PageLayoutProps &
  Pick<DrawerProps, 'anchor' | 'onClose'> & {
    DrawerProps?: Omit<DrawerProps, 'open' | 'anchor' | 'onClose'>;
    drawerContent?: ReactNode;
    disablePageLayout?: boolean;
  };

export function DrawerLayout({
  anchor = 'right',
  onClose,
  children,
  drawerContent,
  DrawerProps,
  disablePageLayout,
  ...pageLayoutProps
}: DrawerLayoutProps) {
  const isMobileView = useMediaQuery((theme: Theme) =>
    theme.breakpoints.down('lg')
  );
  const [hydrated, setHydrated] = useState(false);
  const [open, setOpen] = useState(!isMobileView);
  const { i18n } = useLingui();

  useEffect(() => {
    setOpen(!isMobileView);
  }, [isMobileView]);

  useEffect(() => {
    setHydrated(true);
  }, []);

  const toggleDrawer = () => {
    setOpen((state) => !state);
  };

  const handleClose: DrawerProps['onClose'] = (event, reason) => {
    setOpen(false);
    onClose?.(event, reason);
  };

  return (
    <DrawerContainer
      hydrated={hydrated}
      direction={anchor === 'left' ? 'row-reverse' : 'row'}
      spacing={0}
      position="relative"
    >
      <StyledContent open={open} anchor={anchor} className="drawer-content">
        <Backdrop
          className="drawer-backdrop"
          sx={{
            display: { [breakpoint]: 'none' },
            zIndex: (theme) => theme.zIndex.drawer
          }}
          open={open}
          onClick={(event) => handleClose(event, 'backdropClick')}
        />
        {disablePageLayout ? (
          children
        ) : (
          <PageLayout {...pageLayoutProps}>{children}</PageLayout>
        )}
      </StyledContent>
      <Box
        className="drawer-toggle"
        sx={{
          position: 'sticky',
          top: headerHeight,
          height: `calc(100vh - ${headerHeight}px)`,
          zIndex: (theme) => theme.zIndex.drawer + 1
        }}
      >
        <StyledIconButton
          open={open}
          anchor={anchor}
          color="primary"
          size="small"
          onClick={toggleDrawer}
          aria-label={i18n.t('drawer-layout.aria.toggle-drawer')}
        >
          <StyledChevronLeftIcon open={open} anchor={anchor} />
        </StyledIconButton>
      </Box>
      <StyledDrawer
        {...DrawerProps}
        className={clsx('drawer-panel', DrawerProps?.className)}
        variant="persistent"
        anchor={anchor}
        open={open}
        onClose={handleClose}
      >
        {drawerContent}
      </StyledDrawer>
    </DrawerContainer>
  );
}
