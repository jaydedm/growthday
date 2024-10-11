'use client';

import { Divider, useTheme } from '@mui/material';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

export function PinnedChatMessage({
  sentence,
  length,
  idx,
  gender
}: {
  sentence: string;
  gender?: string;
  length: number;
  idx: number;
}) {
  return (
    <>
      <Box id="pinned-chat-message-container" sx={{ p: 2 }}>
        <Stack spacing={'10px'}>
          <Box
            display="flex"
            flexDirection="column"
            sx={{
              width: '100%'
            }}
            id="message-text-container"
          >
            <Box>
              <Typography
                sx={{
                  fontSize: '14px',
                  lineHeight: '20px'
                }}
              >
                {sentence}
              </Typography>
            </Box>
          </Box>
        </Stack>
      </Box>
      {idx < length - 1 && (
        <Divider
          sx={(theme) => ({
            backgroundColor:
              theme.palette.mode === 'light'
                ? theme.palette.secondary.main
                : theme.palette.secondary.dark
          })}
        />
      )}
    </>
  );
}
