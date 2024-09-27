'use client';
import Chance from 'chance';
import dayjs from 'dayjs';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';

const chance = new Chance();

export function ChatMessage({
  first,
  sentence
}: {
  first?: string;
  sentence?: string;
}) {
  return (
    <Box>
      <Stack spacing={'10px'}>
        <Box>
          <Avatar sx={{ width: 28, height: 28 }} />
        </Box>
        <Box display="flex" flexDirection="column" sx={{ width: '100%' }}>
          <Box
            display="flex"
            flexDirection="row"
            flexGrow={1}
            justifyContent="space-between"
          >
            <Typography
              sx={{
                fontSize: '14px',
                lineHeight: '20px',
                fontWeight: '600'
              }}
            >
              {first || chance.first()}
            </Typography>
            <Typography
              sx={{
                fontSize: '14px',
                lineHeight: '20px',
                color: 'text.secondary'
              }}
            >
              {dayjs().format('h:mmA')}
            </Typography>
          </Box>
          <Box>
            <Typography
              sx={{
                fontSize: '14px',
                lineHeight: '20px'
              }}
            >
              {sentence || chance.sentence()}
            </Typography>
          </Box>
        </Box>
      </Stack>
      {/* <Divider sx={{ my: 2 }} /> */}
    </Box>
  );
}
