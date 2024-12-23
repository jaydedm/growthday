import { Box, Button } from '@mui/material';
import { Trans } from '@lingui/react';

export type AudioBrickedProps = {
  showUpsell: (forced: boolean) => void;
}

export function AudioBricked({ showUpsell }: AudioBrickedProps) {
  return (
    <Box
      sx={{
        position: 'absolute',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
        height: '100%',
        zIndex: 999
      }}
    >
      <Button
        onClick={() => showUpsell(true)}
      >
        <Trans id="common.upgrade-your-plan">
          Upgrade Your Plan
        </Trans>
      </Button>
    </Box>
  );
}
