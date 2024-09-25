'use client';

import React, { useEffect, useCallback } from 'react';
import { styled } from '@mui/material/styles';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import Box from '@mui/material/Box';
import { Theme } from '@mui/material/styles';

interface StyledProps {
  theme: Theme;
  isExpanded: boolean;
}

const Container = styled(Box, {
  shouldForwardProp: (propName) =>
    propName !== 'isExpanded'
})<{ isExpanded: boolean }>(({ theme, isExpanded }: StyledProps) => ({
  position: isExpanded ? 'fixed' : 'relative',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: isExpanded ? '80%' : '100%',
  height: isExpanded ? '80%' : 'auto',
  maxWidth: isExpanded ? '1200px' : 'none',
  maxHeight: isExpanded ? '80vh' : 'none',
  backgroundColor: theme.palette.background.paper,
  borderRadius: theme.shape.borderRadius,
  boxShadow: theme.shadows[4],
  transition: theme.transitions.create(['width', 'height', 'max-width', 'max-height', 'z-index'], {
    duration: theme.transitions.duration.standard,
  }),
  zIndex: isExpanded ? theme.zIndex.modal : 'unset',
  overflow: 'hidden',
  display: 'flex',
  flexDirection: 'column',
  [theme.breakpoints.down('md')]: {
    width: '100%',
    height: isExpanded ? '100%' : 'auto',
    maxHeight: isExpanded ? '90vh' : 'none',
  },
}));

const Content = styled(Box)(({ theme }: { theme: Theme }) => ({
  flexGrow: 1,
  overflowY: 'auto',
  overflowX: 'hidden'
}));

const ExpandedContent = styled(Box, {
  shouldForwardProp: (propName) =>
    propName !== 'isExpanded'
})<{ isExpanded: boolean }>(({ theme, isExpanded }: StyledProps) => ({
  opacity: isExpanded ? 1 : 0,
  maxHeight: isExpanded ? '80vh' : 0,
  overflow: 'hidden',
  transition: theme.transitions.create(['opacity', 'max-height'], {
    duration: theme.transitions.duration.standard,
  }),
  marginTop: theme.spacing(2),
  [theme.breakpoints.down('md')]: {
    maxHeight: isExpanded ? '90vh' : 'none',
  },
}));

const Overlay = styled(Box)(({ theme }: { theme: Theme }) => ({
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: 'rgba(0, 0, 0, 0.5)',
  zIndex: theme.zIndex.modal - 1,
  display: 'flex',
  justifyContent: 'flex-end',
  padding: theme.spacing(2),
}));

const CloseButton = styled(IconButton)(({ theme }) => ({
  color: theme.palette.common.white,
  backgroundColor: 'rgba(0, 0, 0, 0.2)',
  '&:hover': {
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  width: '20px',
  height: '20px',
}));

interface CardToModalProps {
  expandedContent?: React.ReactNode;
  children?: React.ReactNode;
  onClose: () => void;
  isExpanded: boolean;
}

const CardToModal: React.FC<CardToModalProps> = ({ expandedContent, children, onClose, isExpanded = false }) => {

  const handleClose = useCallback(() => {
    if (isExpanded) {
      onClose();
    }
  }, [onClose, isExpanded]);

  useEffect(() => {
    // Since we are manipulating the parent of the Dom, React dom wont be affected.
    if (isExpanded) {
      document.body.classList.add("no-scroll");
    } else {
      document.body.classList.remove("no-scroll");
    }
    return () => {
      document.body.classList.remove("no-scroll");
    };
  }, [isExpanded]);

  return (
    <>
      <Container isExpanded={isExpanded}>
        <Content>
          {children}
          <ExpandedContent isExpanded={isExpanded}>
            {expandedContent}
          </ExpandedContent>
        </Content>
      </Container>
      {isExpanded && (
        <Overlay onClick={handleClose}>
          <CloseButton
            onClick={(e) => {
              e.stopPropagation();
              handleClose();
            }}
            aria-label="close"
          >
            <CloseIcon />
          </CloseButton>
        </Overlay>
      )}
    </>
  );
};

export default CardToModal;
