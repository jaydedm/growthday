'use client';

import {
  SocialShareBar,
  SocialShareBarProps,
} from '@/components/social-share/social-share-bar';
import { Trans } from '@lingui/macro';
import ReplyRoundedIcon from '@mui/icons-material/ReplyRounded';
import { ClickAwayListener, Grow, Popper } from '@mui/material';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import { SxProps, Theme } from '@mui/material/styles';
import {
  bindPopper,
  bindTrigger,
  usePopupState,
} from 'material-ui-popup-state/hooks';
import { useEffect } from 'react';

export type SocialShareButtonProps = SocialShareBarProps & {
  sx?: SxProps<Theme>;
};

export function SocialShareButton({
  sx,
  ...socialShareBarProps
}: SocialShareButtonProps) {
  const popupState = usePopupState({
    variant: 'popper',
  });

  useEffect(() => {
    if (popupState.isOpen) {
      analytics.track('Click', {
        element_id: 'social-share-button',
        type: 'BUTTON',
      });
    }
  }, [popupState.isOpen]);

  return (
    <>
      <Button
        size="small"
        variant="text"
        color="inherit"
        sx={sx}
        {...bindTrigger(popupState)}
      >
        <ReplyRoundedIcon sx={{ transform: 'rotate(180deg) scaleY(-1)' }} />
        <Trans id="common.share">Share</Trans>
      </Button>
      <Popper
        {...bindPopper(popupState)}
        role={undefined}
        placement="bottom-start"
        transition
        disablePortal
        sx={{ zIndex: 1000 }}
      >
        {({ TransitionProps, placement }) => (
          <Grow
            {...TransitionProps}
            style={{
              transformOrigin:
                placement === 'bottom-start' ? 'left top' : 'left bottom',
            }}
          >
            <Paper onClick={popupState.close} elevation={2}>
              <ClickAwayListener onClickAway={popupState.close}>
                <SocialShareBar {...socialShareBarProps} />
              </ClickAwayListener>
            </Paper>
          </Grow>
        )}
      </Popper>
    </>
  );
}
