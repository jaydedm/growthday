'use client';

import { Trans } from '@lingui/macro';
import ReplyRoundedIcon from '@mui/icons-material/ReplyRounded';
import { Button } from '@mui/material';
import IconButton from '@mui/material/IconButton';
import { SxProps, Theme } from '@mui/material/styles';
import { MouseEvent } from 'react';

export type ShareButtonProps = {
  sx?: SxProps<Theme>;
  isTextButton?: boolean;
  onClick?: (event: MouseEvent<HTMLButtonElement, globalThis.MouseEvent>) => void;
};

export function ShareButton({
  sx,
  isTextButton,
  ...buttonProps
}: ShareButtonProps) {

  return (
    <>
      {isTextButton ? (
        <Button
          variant="text"
          color="inherit"
          sx={{ color: 'text.secondary' }}
          startIcon={
            <ReplyRoundedIcon sx={{ transform: 'rotate(180deg) scaleY(-1)' }} />
          }
          {...buttonProps}
        >
          <Trans id="common.share">Share</Trans>
        </Button>
      ) : (
        <IconButton size="small" sx={sx} {...buttonProps}>
          <ReplyRoundedIcon sx={{ transform: 'rotate(180deg) scaleY(-1)' }} />
        </IconButton>
      )}
    </>
  );
}
