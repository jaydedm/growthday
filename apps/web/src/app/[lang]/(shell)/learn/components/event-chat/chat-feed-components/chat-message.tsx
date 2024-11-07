'use client';
import { authStore } from '@/stores/auth-store';
import { chatStore } from '@/stores/chat-store';
import { MoreHoriz } from '@mui/icons-material';
import { Fade, Menu, MenuItem, useTheme } from '@mui/material';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import dayjs from 'dayjs';
import { useState } from 'react';
import {
  useDeleteMessageMutation
} from '../event-chat-hooks/event-chat-async-hooks';
import { VirtuosoProps } from '../types';
import { useGetRoomId } from '../event-chat-helpers';

export const ChatMessage: VirtuosoProps['ItemContent'] = ({
  data: message,
  context: { messageListRef }
}) => {
  const profileImageUrl = message?.author?.profileImage?.url;
  const user = authStore.useTracked.user();
  const theme = useTheme();

  const isUsersMessage = user?.id === message.owner;
  const isEditing = chatStore.useTracked.isEditing();
  const [hover, setHover] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const roomId = useGetRoomId();
  const { mutate } = useDeleteMessageMutation(messageListRef, roomId);
  const hasBeenEdited = message.updatedAt !== message.createdAt;

  const handleMenuClick = (event: React.MouseEvent<SVGSVGElement>) => {
    setAnchorEl(event.currentTarget as unknown as HTMLElement);
  };

  const handleClose = () => {
    setHover(false);
    setAnchorEl(null);
  };

  const handleEdit = () => {
    chatStore.set.isEditing(message.id as string);
    handleClose();
    chatStore.set.chatInput(message?.content);
  };

  const handleDelete = () => {
    mutate(message.id as string);
  };

  return (
    <Box
      id="chat-message-container"
      sx={{
        p: 1,
        backgroundColor:
          isEditing === message.id
            ? theme.palette.mode === 'light'
              ? theme.palette.grey[200]
              : theme.palette.grey[800]
            : 'inherit',
        ':hover': {
          backgroundColor: isUsersMessage
            ? theme.palette.mode === 'light'
              ? theme.palette.grey[200]
              : theme.palette.grey[800]
            : 'inherit'
        }
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <Stack spacing={'10px'}>
        <Box>
          <Avatar sx={{ width: 28, height: 28 }} src={profileImageUrl} />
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
            alignItems="center"
          >
            <Typography
              sx={{
                fontSize: '14px',
                lineHeight: '20px',
                fontWeight: '600'
              }}
            >
              {message?.author?.displayName ?? 'Unknown User'}
            </Typography>
            <Box display="flex" alignItems="center" gap={1}>
              {isUsersMessage && (
                <Fade in={hover} timeout={300}>
                  <Box>
                    <MoreHoriz
                      sx={{
                        ':hover': {
                          cursor: 'pointer'
                        }
                      }}
                      onClick={handleMenuClick}
                    />
                    <Menu
                      anchorEl={anchorEl}
                      open={Boolean(anchorEl)}
                      onClose={handleClose}
                    >
                      <MenuItem onClick={handleEdit}>Edit</MenuItem>
                      <MenuItem onClick={handleDelete}>Delete</MenuItem>
                    </Menu>
                  </Box>
                </Fade>
              )}
              <Typography
                sx={{
                  fontSize: '14px',
                  lineHeight: '20px',
                  color: 'text.secondary'
                }}
              >
                {dayjs.utc(message?.createdAt).tz().format('LT')}
              </Typography>
            </Box>
          </Box>
          <Box sx={{ pt: 0.5, position: 'relative' }}>
            <Typography
              sx={{
                fontSize: '14px',
                lineHeight: '20px'
              }}
            >
              {message?.content} {message.isEdited &&<span style={{opacity: '.5'}}>{' ' + '(Edited)'} </span>}
            </Typography>
          </Box>
        </Box>
      </Stack>
    </Box>
  );
};
