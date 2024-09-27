import { StyledTextField } from '@/components/search-input';
import { Box, Button, Stack, useTheme } from '@mui/material';
import SendIcon from '@mui/icons-material/SendOutlined';

export function ChatInput() {
  const theme = useTheme();
  return (
    <Box
      sx={{
        p: 2,
        backgroundColor: theme.palette.background.default
      }}
    >
      <Stack spacing={1}>
        <StyledTextField
          id="chat-message-input"
          fullWidth
          size="small"
          placeholder="Send a message to all"
        />
        <Button
          variant="contained"
          size="small"
          sx={{
            borderRadius: '4px',
            padding: '4px 6px 6px 10px',
            minWidth: 'auto'
          }}
        >
          <SendIcon
            sx={{
              height: '22px',
              width: '22px',
              transform: 'rotate(-45deg)'
            }}
          />
        </Button>
      </Stack>
    </Box>
  );
}
