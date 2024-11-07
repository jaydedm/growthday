'use client';

import { StyledTextField } from '@/components/search-input';
import { useGraphqlClient } from '@/libs/amplify/client';
import { authStore } from '@/stores/auth-store';
import { chatStore } from '@/stores/chat-store';
import { playerStore } from '@/stores/player-store';
import SendIcon from '@mui/icons-material/SendOutlined';
import { Box, Button, Stack, useTheme } from '@mui/material';
import { outlinedInputClasses } from '@mui/material/OutlinedInput';
import { VirtuosoMessageListMethods } from '@virtuoso.dev/message-list';
import { RefObject, useState } from 'react';
import { useGetCurrentUserProfile } from '../../../../profile/api/user-profile/read/client';
import {
  useAddChatMessageMutation,
  useChatRoomDetails,
  useEditMessageMutation
} from '../event-chat-hooks/event-chat-async-hooks';
import { EventChatMessage } from '../types';
import CheckOutlinedIcon from '@mui/icons-material/CheckOutlined';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import { useLingui } from '@lingui/react';

interface ChatInputProps {
  slugId: string;
  messageListRef: RefObject<VirtuosoMessageListMethods<EventChatMessage, {}>>;
}

export function ChatInput({ slugId, messageListRef }: ChatInputProps) {
  const theme = useTheme();
  const { i18n } = useLingui();
  const graphQl = useGraphqlClient();
  const { data: chatRoomDetails } = useChatRoomDetails(slugId);
  const playerInstancesMap = playerStore.use.playerInstancesMap();
  const roomId = chatRoomDetails?.[0]?.id ?? '';
  const user = authStore.useTracked.user();

  const textInputValue = chatStore.useTracked.chatInput();

  const [unseenMessages, setUnseenMessages] = useState(0);

  const { data: currentUserProfile } = useGetCurrentUserProfile();

  const addChatMessageMutation = useAddChatMessageMutation(
    graphQl,
    roomId,
    messageListRef
  );

  const { mutate, isPending } = addChatMessageMutation;
  const { mutate: editMutate } = useEditMessageMutation(messageListRef, roomId);
  const isEditing = chatStore.useTracked.isEditing();

  const composeMessage = (id?: string): EventChatMessage => {
    if (id) {
      return {
        roomId,
        type: 'TEXT',
        createdAt: new Date().toISOString(),
        mediaPosition: Math.round(
          playerInstancesMap[slugId]?.ref?.current?.currentTime ?? 0
        ),
        content: textInputValue,
        id: isEditing,
        owner: user?.id,
        isEdited: false,
        author: {
          displayName: currentUserProfile?.displayName ?? '',
          profileImage: {
            url: currentUserProfile?.profileImage?.url ?? ''
          }
        }
      };
    }
    return {
      roomId,
      type: 'TEXT',
      createdAt: new Date().toISOString(),
      mediaPosition: Math.round(
        playerInstancesMap[slugId]?.ref?.current?.currentTime ?? 0
      ),
      content: textInputValue,
      owner: user?.id,
      isEdited: false,
      author: {
        displayName: currentUserProfile?.displayName ?? '',
        profileImage: {
          url: currentUserProfile?.profileImage?.url ?? ''
        }
      }
    };
  };

  const handleMutate = () => {
    const newMessage: EventChatMessage = composeMessage(isEditing);
    if (isEditing) {
      editMutate(newMessage);
      chatStore.set.isEditing('');
      chatStore.set.chatInput('');
      return;
    }
    messageListRef.current?.data.append(
      [newMessage],
      ({ atBottom, scrollInProgress }) => {
        if (atBottom || scrollInProgress) {
          return 'instant';
        } else {
          setUnseenMessages((val) => val + 1);
          return false;
        }
      }
    );
    mutate(composeMessage());
    chatStore.set.chatInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleMutate();
    }
  };

  const handleCancelEdit = () => {
    chatStore.set.chatInput('');
    chatStore.set.isEditing('');
  };

  return (
    <Box
      sx={{
        p: 2,
        backgroundColor: theme.palette.background.default
      }}
    >
      <Stack spacing={1}>
        <StyledTextField
          multiline
          maxRows={5}
          id="chat-message-input"
          fullWidth
          size="small"
          placeholder={i18n.t({
            id: 'send-a-message-to-all-event-chat-greeting',
            message: 'Send a message to all'
          })}
          value={textInputValue}
          onChange={(e) => {
            if (!isPending) {
              chatStore.set.chatInput(e.target.value);
            }
          }}
          onKeyDown={handleKeyDown}
          sx={{
            [`.${outlinedInputClasses.root}`]: {
              backgroundColor: 'var(--mui-palette-background-paper)',
              opacity: isPending ? 0.5 : 1,
              backgroundImage: 'var(--mui-overlays-1)'
            }
          }}
        />
        {isEditing && (
          <Button
            variant="contained"
            size="small"
            sx={{
              borderRadius: '4px',
              padding: '4px 6px 6px 10px',
              minWidth: 'auto',
              backgroundColor: theme.palette.error.main
            }}
            disabled={!chatRoomDetails || !chatRoomDetails[0] || isPending}
            onClick={handleCancelEdit}
          >
            <CloseOutlinedIcon sx={{ pr: '5px' }} />
          </Button>
        )}
        <Button
          variant="contained"
          size="small"
          sx={{
            borderRadius: '4px',
            padding: '4px 6px 6px 10px',
            minWidth: 'auto',
            alignSelf: 'flex-end',
            height: 40,
            width: 40
          }}
          disabled={!chatRoomDetails || !chatRoomDetails[0] || isPending}
          onClick={handleMutate}
        >
          {isEditing ? (
            <CheckOutlinedIcon />
          ) : (
            <SendIcon
              sx={{
                transform: 'rotate(-45deg)'
              }}
            />
          )}
        </Button>
      </Stack>
    </Box>
  );
}
