'use client';

import { EntityItem } from '@/api/entities/types';
import { SocialShareBar } from '@/components/social-share/social-share-bar';
import { Trans } from '@lingui/macro';
import CloseIcon from '@mui/icons-material/Close';
import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import { AddToCalendarButton } from './add-to-calendar-button';
import { LiveEventDatetime } from './live-event-datetime';

type RSVPDialogProps = {
  open: boolean;
  onClose: () => void;
  entity: EntityItem;
};

export function RSVPDialog({ open, onClose, entity }: RSVPDialogProps) {
  const entityTitle = entity.title;
  return (
    <Dialog
      id="rsvp-dialog"
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      sx={{ p: 3 }}
    >
      <IconButton
        aria-label="close"
        onClick={onClose}
        sx={{
          position: 'absolute',
          right: 8,
          top: 8,
          color: (theme) => theme.palette.grey[500]
        }}
      >
        <CloseIcon />
      </IconButton>
      <DialogTitle textAlign="center" sx={{ pt: 5, pb: 0 }}>
        <Trans id="rsvp-dialog.title">
          You are attending <strong>{entityTitle}</strong>!
        </Trans>
      </DialogTitle>
      <DialogContent>
        <Box display="flex" flexDirection="row" justifyContent="center">
          <LiveEventDatetime entity={entity} />
        </Box>
        <Box sx={{ px: 3, mt: 2 }}>
          <SocialShareBar appendedPathname={`/learn/events/${entity.id}`} />
        </Box>
        <Box
          display="flex"
          flexDirection="row"
          justifyContent="center"
          sx={{ mt: 3 }}
        >
          <AddToCalendarButton entity={entity} />
        </Box>
      </DialogContent>
    </Dialog>
  );
}
