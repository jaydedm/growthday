'use client';

import { ReactNode, useCallback, useEffect } from 'react';
import { styled } from '@mui/material/styles';
import { Box } from '@mui/material';
import { ClickAwayListener } from '@mui/base/ClickAwayListener';

const StyledBackdrop = styled(Box, {
  shouldForwardProp: (propName) => propName !== 'show'
})<{ show?: Boolean }>(({ theme, show }) => ({
  position: show ? 'fixed' : 'relative',
  top: 0,
  left: 0,
  width: '100%',
  height: show ? '100%' : 'unset',
  backgroundColor: show ? 'rgba(0, 0, 0, 0.5)' : 'initial',
  zIndex: show ? 100000 : 'unset',
}));

const StyledBackdropItem = styled(Box, {
  shouldForwardProp: (propName) => propName !== 'show'
})<{ show?: Boolean }>(({ theme, show }) => ({
  position: show ? 'fixed' : 'relative',
  width: '100%',
  top: '1.5rem',
  maxWidth: '1200px',
  zIndex: show ? 100001 : 'unset',
}));

export type BackdropContainerProps = {
  show: Boolean;
  onClose: () => void;
  children?: ReactNode;
};

export const BackdropContainer = ({ children, onClose, show = false }: BackdropContainerProps) => {

  const handleClick = useCallback(() => {
    if (show) {
      onClose();
    }

  }, [onClose, show]);

  useEffect(() => {
    // Since we are manipulating the parent of the Dom, React dom wont be affected.
    if (show) {
      document.body.classList.add("no-scroll");
    } else {
      document.body.classList.remove("no-scroll");
    }
    return () => {
      document.body.classList.remove("no-scroll");
    };
  }, [show]);

  return (
    <>
      <StyledBackdrop show={show} />
      <ClickAwayListener onClickAway={handleClick}  >
        <StyledBackdropItem show={show}>
          <Box sx={{ height: (show ? '94vh' : 'unset'), overflow: 'auto' }}>
            {children}
          </Box>
        </StyledBackdropItem>
      </ClickAwayListener >
    </>
  )
};
