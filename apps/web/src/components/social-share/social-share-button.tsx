'use client';

import {
  SocialShareBar,
  SocialShareBarProps
} from '@/components/social-share/social-share-bar';
import { Trans } from '@lingui/macro';
import ReplyRoundedIcon from '@mui/icons-material/ReplyRounded';
import { Button } from '@mui/material';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import IconButton from '@mui/material/IconButton';
import { SxProps, Theme } from '@mui/material/styles';
import {
  bindDialog,
  bindTrigger,
  usePopupState
} from 'material-ui-popup-state/hooks';
import { useEffect } from 'react';

export type SocialShareButtonProps = SocialShareBarProps & {
  sx?: SxProps<Theme>;
  isTextButton?: boolean;
};

export function SocialShareButton({
  sx,
  isTextButton,
  ...socialShareBarProps
}: SocialShareButtonProps) {
  const dialogState = usePopupState({
    variant: 'dialog'
  });

  useEffect(() => {
    if (dialogState.isOpen) {
      analytics.track('Click', {
        element_id: 'social-share-button',
        type: 'BUTTON'
      });
    }
  }, [dialogState.isOpen]);

  return (
    <>
      {isTextButton ? (
        <Button
          {...bindTrigger(dialogState)}
          variant="text"
          color="inherit"
          sx={{ color: 'text.secondary' }}
          startIcon={
            <ReplyRoundedIcon sx={{ transform: 'rotate(180deg) scaleY(-1)' }} />
          }
        >
          <Trans id="common.share">Share</Trans>
        </Button>
      ) : (
        <IconButton size="small" sx={sx} {...bindTrigger(dialogState)}>
          <ReplyRoundedIcon sx={{ transform: 'rotate(180deg) scaleY(-1)' }} />
        </IconButton>
      )}

      <Dialog maxWidth="sm" fullWidth {...bindDialog(dialogState)}>
        <DialogContent>
          <SocialShareBar {...socialShareBarProps} />
        </DialogContent>
      </Dialog>
    </>
  );
}
