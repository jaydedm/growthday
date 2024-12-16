'use client';

import Image from 'next/image';
import { Trans } from '@lingui/macro';
import CloseIcon from '@mui/icons-material/Close';
import { Box, Button, Dialog, DialogContent, IconButton, Stack, Typography } from '@mui/material';
import { upsellRedirectDialogStore } from '@/stores/upsell-redirect-dialog-store';
import brendon from './brendon-ultra.png';
import { Entitlement } from '@/entitlements/enums';
import { UltraIcon } from './ultra-icon';

export function UpsellRedirectDialog() {
  const isOpen = upsellRedirectDialogStore.use.isOpen();
  const entitlement = upsellRedirectDialogStore.use.entitlement();

  const handleClose = () => upsellRedirectDialogStore.set.isOpen(false);

  const href = entitlement === Entitlement.ULTRA
    ? 'https://www.growthday.com/ultra'
    : entitlement?.includes('CHPC')
      ? 'https://www.growthday.com/chpc'
      : '';

  return (
    <Dialog
      id={entitlement === Entitlement.ULTRA ? 'ultra-upsell-dialog' : 'chpc-upsell-dialog'}
      open={isOpen}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      sx={{ p: 0 }}
    >
      <IconButton
        aria-label="close"
        onClick={handleClose}
        sx={{
          position: 'absolute',
          right: 8,
          top: 8,
          color: (theme) => theme.palette.grey[500]
        }}
      >
        <CloseIcon />
      </IconButton>
      <DialogContent sx={{ px: 1, mt: 4 }}>
        <Box sx={{ background: 'black' }}>
          <Stack direction="column" spacing={3}>
            <Box sx={{ pt: 3 }}>
              <UltraIcon />
            </Box>
            <Typography
              sx={{
                px: 3,
                fontWeight: '16px',
                fontSize: '16px',
                lineHeight: '24px',
                color: 'white',
                textAlign: 'center'
              }}
            >
              <Trans id="upsell-dialog.ultra.description">
                Join Brendon Burchard&#39;s private group and success accelerator to advance your life and business!
              </Trans>
            </Typography>
            <Box>
              <Image
                src={brendon}
                alt="Brendon Burchard"
                width="442"
                height="201"
                style={{
                  width: '100%',
                  height: 'auto'
                }}
              />
            </Box>
          </Stack>
        </Box>
        <Box
          display="flex"
          flexDirection="row"
          justifyContent="center"
        >
          <Button href={href} target="_blank" rel="noopener noreferrer" sx={{ mt: 3 }}>
            <Trans id="common.learn-more">
              Learn More
            </Trans>
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
}
