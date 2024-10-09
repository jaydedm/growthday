
import { ReactNode } from 'react';
import { Trans } from '@lingui/macro';
import LockIcon from '@mui/icons-material/Lock';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';

export type UnsubscribeViewProps = {
  children?: ReactNode;
  chatTitle: string
};

const ultraPageURL = 'https://www.growthday.com/ultra';
const chcpPageURL = 'https://www.growthday.com/chpc';

export function UnsubscribeView({
  chatTitle,
  children
}: UnsubscribeViewProps) {

  return (
    <Stack sx={{
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      gap: '1rem'
    }}>
      <Stack alignItems="center" flexDirection="column" justifyContent="space-between" gap="1rem">
        <IconButton
          id="locked-content-button"
          size="small"
          sx={{ width: 50, height: 50, borderRadius: '2rem', backgroundColor: 'grey.200' }
          }
        >
          <LockIcon sx={{ fontSize: 30 }} />
        </IconButton >
        <Typography variant="h6" fontWeight={600}>

          {chatTitle === "CHPC" ? (
            <Trans id={`community.chat.lockedCHCP`}>
              This is a private space for CHPC members only
            </Trans>
          ) : (
            <Trans id={`community.chat.lockedUltra`}>
              This is a private space for ULTRA members only
            </Trans>
          )}
        </Typography>
        <Button size="medium" href={chatTitle === "CHPC" ? chcpPageURL : ultraPageURL}>
          <Typography variant="h6" fontWeight={600}>
            <Trans id={`community.chat.link`}>
              Learn More
            </Trans>
          </Typography>
        </Button>
      </Stack>
      <Box sx={{ marginY: "1rem" }}>
        {children}
      </Box>
    </Stack >
  );
}
