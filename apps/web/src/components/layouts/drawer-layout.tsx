'use client';

import { PageLayout, PageLayoutProps } from '@/components/layouts/page-layout';
import { useLingui } from '@lingui/react';
import { DrawerProps, ModalProps, NoSsr, useTheme } from '@mui/material';
import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import Stack from '@mui/material/Stack';
import { styled } from '@mui/material/styles';
import IconButton from '@mui/material/IconButton';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import { Breakpoint } from '@mui/system/createTheme/createBreakpoints';
import { ReactNode, useEffect, useRef, useState } from 'react';
import useMediaQuery from '@mui/material/useMediaQuery';

const drawerWidth = 400;
const headerHeight = 64;
const breakpoint: Breakpoint = 'lg';

const StyledContent = styled('div', {
  shouldForwardProp: (propName) =>
    !['open', 'anchor'].includes(propName as string)
})<{
  open: boolean;
  anchor: DrawerProps['anchor'];
}>(({ theme, open, anchor }) => ({
  minWidth: 0,
  flexGrow: 1,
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

const StyledDrawer = styled(Drawer)({
  position: 'sticky',
  top: headerHeight,
  height: `calc(100vh - ${headerHeight}px)`,
  overflowY: 'auto',
  overflowX: 'hidden',
  width: drawerWidth,
  flexShrink: 0,
  pointerEvents: 'none',
  '& > .MuiDrawer-paper': {
    boxSizing: 'border-box',
    position: 'relative',
    width: '100%',
    pointerEvents: 'auto'
  }
});

const StyledMobileDrawer = styled(Drawer)({
  '&, & > .MuiModal-backdrop, & > .MuiDrawer-paper': {
    top: headerHeight,
    height: `calc(100vh - ${headerHeight}px)`
  },
  '& > .MuiDrawer-paper': {
    boxSizing: 'border-box',
    width: drawerWidth
  }
});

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
  // Check if the screen size is above the specified breakpoint
  const theme = useTheme();
  const isAboveBreakpoint = useMediaQuery(theme.breakpoints.up(breakpoint), {
    // Do not re-render twice on the client.
    noSsr: true,
    defaultMatches: true
  });

  // Cannot set initial state due to SSR hydration issues
  const [open, setOpen] = useState(false);

  // Open the drawer on larger screens
  const didUpdateOpen = useRef(false);
  useEffect(() => {
    if (!didUpdateOpen.current) {
      didUpdateOpen.current = true;
      setOpen(isAboveBreakpoint);
    }
  }, [isAboveBreakpoint]);

  const { i18n } = useLingui();

  const toggleDrawer = () => {
    setOpen((state) => !state);
  };

  const handleClose: ModalProps['onClose'] = (event, reason) => {
    setOpen(false);
    onClose?.(event, reason);
  };

  return (
    <Stack
      direction={anchor === 'left' ? 'row-reverse' : 'row'}
      spacing={0}
      position="relative"
    >
      <StyledContent open={open} anchor={anchor}>
        {disablePageLayout ? (
          children
        ) : (
          <PageLayout {...pageLayoutProps}>{children}</PageLayout>
        )}
      </StyledContent>
      <Box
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
      <NoSsr>
        {!isAboveBreakpoint && (
          <StyledMobileDrawer
            {...DrawerProps}
            variant="temporary"
            anchor={anchor}
            open={open}
            ModalProps={{
              keepMounted: true
            }}
            sx={{
              display: { xs: 'block', [breakpoint]: 'none' }
            }}
            onClose={handleClose}
          >
            {drawerContent}
          </StyledMobileDrawer>
        )}
      </NoSsr>
      <StyledDrawer
        {...DrawerProps}
        variant="persistent"
        anchor={anchor}
        open={open}
        sx={{
          display: { xs: 'none', [breakpoint]: 'block' }
        }}
        onClose={handleClose}
      >
        {drawerContent}
      </StyledDrawer>
    </Stack>
  );
}
