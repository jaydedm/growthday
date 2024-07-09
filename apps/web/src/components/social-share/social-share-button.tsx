'use client';

import {
  SocialShareBar,
  SocialShareBarProps,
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
  usePopupState,
} from 'material-ui-popup-state/hooks';
import { useEffect } from 'react';

export type SocialShareButtonProps = SocialShareBarProps & {
  sx?: SxProps<Theme>;
  isIconButton?: boolean;
};

export function SocialShareButton({
  sx,
  isIconButton = true,
  ...socialShareBarProps
}: SocialShareButtonProps) {
  const dialogState = usePopupState({
    variant: 'dialog',
  });

  useEffect(() => {
    if (dialogState.isOpen) {
      analytics.track('Click', {
        element_id: 'social-share-button',
        type: 'BUTTON',
      });
    }
  }, [dialogState.isOpen]);

  return (
    <>
      {isIconButton && (
        <IconButton size="small" sx={sx} {...bindTrigger(dialogState)}>
          <ReplyRoundedIcon sx={{ transform: 'rotate(180deg) scaleY(-1)' }} />
        </IconButton>
      )}

      {!isIconButton && (
        <Button
          {...bindTrigger(dialogState)}
          startIcon={
            <ReplyRoundedIcon sx={{ transform: 'rotate(180deg) scaleY(-1)' }} />
          }
          sx={(theme) => ({
            background: theme.palette.background.paper,
            color: theme.palette.text.secondary,
            '&:hover': {
              backgroundColor: theme.palette.background.default,
            },
          })}
        >
          <Trans id="common.share">Share</Trans>
        </Button>
      )}

      <Dialog maxWidth="sm" fullWidth {...bindDialog(dialogState)}>
        <DialogContent>
          <SocialShareBar {...socialShareBarProps} />
        </DialogContent>
      </Dialog>
    </>
  );
}
