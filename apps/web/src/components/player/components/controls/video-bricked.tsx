import { Box, Button, Typography } from '@mui/material';
import { Trans } from '@lingui/macro';

export type VideoBrickedProps = {
  showUpsell: (forced: boolean) => void;
}

export function VideoBricked({ showUpsell }: VideoBrickedProps) {
  return (
    <Box
      className="bricked-overlay"
      sx={{
        position: 'absolute',
        left: '0',
        top: '0',
        width: '100%',
        backgroundColor: 'rgba(0, 0, 0, 0.9)',
        color: 'white',
        zIndex: 1000
      }}
    >
      <Box
        className="bricked-overlay-container"
        display="flex"
        height="100%"
        width="100%"
        sx={{
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <Box
          maxWidth="80%"
          display="flex"
          flexDirection="column"
          justifyItems="center"
        >
          <Typography
            className="bricked-overlay-title"
            fontWeight="600"
            textAlign="center"
          >
            <Trans id="bricked.title">
              Feeling inspired?
              <br />
              Get the full experience!
            </Trans>
          </Typography>

          <Typography
            className="brick-overlay-description"
            fontWeight="600"
            textAlign="center"
            sx={{ mt: 2 }}
          >
            <Trans id="bricked.description">
              Upgrade plan to continue.
            </Trans>
          </Typography>

          <Box
            display="flex"
            flexDirection="row"
            flexGrow={1}
            justifyContent="center"
            sx={{ mt: 4 }}
            onClick={() => showUpsell(true)}
          >
            <Button>
              <Trans id="common.upgrade-your-plan">
                Upgrade Your Plan
              </Trans>
            </Button>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}