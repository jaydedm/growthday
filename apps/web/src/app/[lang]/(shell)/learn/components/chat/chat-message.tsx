'use client';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Chance from 'chance';
import dayjs from 'dayjs';

const chance = new Chance();

export function ChatMessage({
  first,
  sentence,
  gender
}: {
  first?: string;
  sentence?: string;
  gender?: string
}) {
  const mockMessage = {
    createdAt: dayjs().format('h:mmA'),
    author: {
      displayName: 'Test McGee',
      profileImage:
        gender === 'Male'
          ? 'https://avatar.iran.liara.run/public/boy?username=Ash'
          : 'https://avatar.iran.liara.run/public/girl?username=Ash'
    }
  };

  return (
    <Box id="chat-message-container">
      <Stack spacing={'10px'}>
        <Box>
          <Avatar
            sx={{ width: 28, height: 28 }}
            src={mockMessage.author.profileImage}
          />
        </Box>
        <Box
          display="flex"
          flexDirection="column"
          sx={{
            width: '100%'
          }}
          id="message-text-container"
        >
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
              {mockMessage.author.displayName}
            </Typography>
            <Typography
              sx={{
                fontSize: '14px',
                lineHeight: '20px',
                color: 'text.secondary'
              }}
            >
              {mockMessage.createdAt}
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
    </Box>
  );
}
